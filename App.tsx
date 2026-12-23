import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, Share, StyleSheet, Text, View, useColorScheme, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { randomStrip, type Language, type Strip } from './src/commitstrip';
import { shareComicLink } from './src/share.ts';

const words = {
  fr: { title: 'CommitStrip', subtitle: 'LECTEUR NON OFFICIEL', random: 'Au hasard', next: 'Une autre BD',
    loading: 'On cherche une planche…', error: 'Impossible de charger une planche.', retry: 'Réessayer',
    original: 'Voir sur CommitStrip ↗', credit: '© CommitStrip · Publication originale', welcome: 'Une dose d’humour de développeur, à chaque clic.',
    share: 'Partager le lien', shareError: 'Impossible d’ouvrir le menu de partage.', imageError: 'Image indisponible. Réessaie ou ouvre la publication originale.' },
  en: { title: 'CommitStrip', subtitle: 'UNOFFICIAL READER', random: 'Random strip', next: 'Another comic',
    loading: 'Finding a comic…', error: 'Could not load a comic.', retry: 'Try again', original: 'View on CommitStrip ↗',
    credit: '© CommitStrip · Original publication', welcome: 'A little developer humor with every tap.',
    share: 'Share link', shareError: 'Could not open the share menu.', imageError: 'Image unavailable. Try again or open the original post.' },
};
const palette = {
  dark: {bg:'#10121B', card:'#1A1D29', elevated:'#232638', border:'#33364B', text:'#F4F2FF', muted:'#ABAEC3', primary:'#B4A7FF', ink:'#1A143B', error:'#FFADA9'},
  light:{bg:'#F4F3FA', card:'#FFFFFF', elevated:'#E8E5F4', border:'#DDD9EB', text:'#191725', muted:'#676278', primary:'#5742CB', ink:'#FFFFFF', error:'#B63137'},
};

function ShuffleIcon({color}:{color:string}) {
  const segments = [
    [2, 4, 5, 4], [5, 4, 15, 16], [15, 16, 18, 16],
    [2, 16, 5, 16], [5, 16, 15, 4], [15, 4, 18, 4],
    [15, 1, 18, 4], [18, 4, 15, 7],
    [15, 13, 18, 16], [18, 16, 15, 19],
  ];
  return <View style={{width:22,height:20,flexShrink:0}} pointerEvents="none" accessible={false}>
    {segments.map(([x1,y1,x2,y2],i)=>{
      const length = Math.hypot(x2-x1,y2-y1);
      const angle = Math.atan2(y2-y1,x2-x1);
      return <View key={i} style={{position:'absolute',backgroundColor:color,borderRadius:1,
        width:length+1,height:2,left:1+(x1+x2-length-1)/2,top:(y1+y2)/2-1,
        transform:[{rotate:`${angle}rad`}]}}/>;
    })}
  </View>;
}

function ShareIcon({color}:{color:string}) {
  return <View style={styles.shareIcon} pointerEvents="none" accessible={false}>
    <View style={[styles.shareLine,{backgroundColor:color,top:7,transform:[{rotate:'-26.565deg'}]}]}/>
    <View style={[styles.shareLine,{backgroundColor:color,top:15,transform:[{rotate:'26.565deg'}]}]}/>
    <View style={[styles.shareDot,{backgroundColor:color,left:1,top:9}]}/>
    <View style={[styles.shareDot,{backgroundColor:color,left:17,top:1}]}/>
    <View style={[styles.shareDot,{backgroundColor:color,left:17,top:17}]}/>
  </View>;
}

function Reader() {
  const dark = useColorScheme() === 'dark';
  const c = dark ? palette.dark : palette.light;
  const {width} = useWindowDimensions();
  const contentWidth = Math.min(width - 32, 760);
  const [language,setLanguage] = useState<Language>('fr');
  const [strip,setStrip] = useState<Strip|null>(null);
  const [busy,setBusy] = useState(true);
  const [error,setError] = useState(false);
  const [failedImages,setFailedImages] = useState<string[]>([]);
  const recent = useRef<Record<Language, number[]>>({fr:[],en:[]});
  const request = useRef<AbortController|null>(null);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const copy = words[language];

  async function load(lang: Language) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);setError(false);setFailedImages([]);
    try {
      const next = await randomStrip(lang, recent.current[lang], controller.signal);
      if (controller.signal.aborted) return;
      recent.current[lang] = [next.id, ...recent.current[lang]].slice(0,16);
      setStrip(next);
      scroll.current?.scrollTo({y:0,animated:false});
    } catch {
      if (!controller.signal.aborted) setError(true);
    } finally { if (!controller.signal.aborted) setBusy(false); }
  }
  useEffect(() => {
    setStrip(null);
    void load(language);
    return () => request.current?.abort();
  },[language]);

  const formattedDate = strip?.date ? new Date(strip.date+'T12:00:00').toLocaleDateString(language==='fr'?'fr-FR':'en-GB',{day:'numeric',month:'long',year:'numeric'}) : '';
  const openOriginal = () => { if (strip) void Linking.openURL(strip.link).catch(()=>setError(true)); };
  const shareOriginal = () => { void shareComicLink(strip, content=>Share.share(content)).catch(()=>Alert.alert(copy.shareError)); };

  return (
    <SafeAreaView style={[styles.root,{backgroundColor:c.bg}]}>
      <StatusBar style={dark?'light':'dark'} />
      <View style={[styles.header,{borderBottomColor:c.border}]}>
        <View style={styles.brand}>
          <View style={[styles.mark,{backgroundColor:c.primary}]}>
            <Text style={{color:c.ink,fontSize:23,fontWeight:'900'}}>{'</>'}</Text>
          </View>
          <View style={{flexShrink:1}}>
            <Text style={[styles.title,{color:c.text}]}>{copy.title}</Text>
            <Text style={[styles.eyebrow,{color:c.muted}]}>{copy.subtitle}</Text>
          </View>
        </View>
        <View accessibilityRole="radiogroup" style={[styles.langGroup,{backgroundColor:c.elevated}]}>
          {(['fr','en'] as const).map(lang => (
            <Pressable key={lang} accessibilityRole="radio" accessibilityState={{checked:language===lang}} onPress={()=>setLanguage(lang)}
              style={[styles.lang,{backgroundColor:lang===language?c.primary:'transparent'}]}>
              <Text style={{color:lang===language?c.ink:c.text,fontWeight:'700',fontSize:13}}>{lang.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <ScrollView ref={scroll} style={{flex:1}} contentContainerStyle={[styles.scroll,{minHeight:'100%'}]}>
        <View style={{width:contentWidth,alignSelf:'center',gap:12}}>
          <Text style={[styles.intro,{color:c.muted}]}>{copy.welcome}</Text>
          {strip && <View style={[styles.card,{backgroundColor:c.card,borderColor:c.border}]}>
            <View style={styles.cardHead}>
              <Text style={[styles.date,{color:c.muted}]}>{formattedDate}</Text>
              <Text accessibilityRole="header" style={[styles.comicTitle,{color:c.text}]}>{strip.title}</Text>
            </View>
            {strip.images.map(pic=>(
              <View key={pic.uri} style={{backgroundColor:'#fff',marginHorizontal:8,borderRadius:8,overflow:'hidden'}}>
                {failedImages.includes(pic.uri)?
                  <Pressable onPress={openOriginal} style={{padding:24}} accessibilityRole="link"><Text style={{color:'#444',textAlign:'center'}}>{copy.imageError}</Text></Pressable>:
                  <Image source={{uri:pic.uri}} recyclingKey={pic.uri} cachePolicy="memory" contentFit="contain"
                    accessibilityLabel={strip.title} style={{width:'100%',aspectRatio:pic.width/pic.height}}
                    onError={()=>setFailedImages(prev=>[...prev,pic.uri])} />}
              </View>
            ))}
            <View style={styles.creditArea}>
              <Text style={{color:c.muted,fontSize:12}}>{copy.credit}</Text>
              <Pressable accessibilityRole="link" onPress={openOriginal}>
                <Text style={{color:c.primary,fontWeight:'700',fontSize:14,paddingVertical:8}}>{copy.original}</Text>
              </Pressable>
            </View>
          </View>}
          {busy&&!strip&&<View style={[styles.placeholder,{backgroundColor:c.card,borderColor:c.border}]}>
            <ActivityIndicator size="large" color={c.primary}/><Text style={{color:c.muted}}>{copy.loading}</Text>
          </View>}
          {error&&<View accessibilityRole="alert" style={[styles.notice,{backgroundColor:c.card,borderColor:c.border}]}>
            <Text style={{color:c.error,fontWeight:'600'}}>{copy.error}</Text>
            <Pressable onPress={()=>void load(language)} accessibilityRole="button"><Text style={{color:c.primary,padding:12,fontWeight:'700'}}>{copy.retry}</Text></Pressable>
          </View>}
        </View>
      </ScrollView>
      <View style={[styles.footer,{backgroundColor:c.bg,borderTopColor:c.border}]}>
        <View style={[styles.footerActions,{width:contentWidth}]}>
          <Pressable accessibilityRole="button" accessibilityState={{disabled:busy,busy}} disabled={busy} onPress={()=>void load(language)}
            style={({pressed})=>[styles.randomButton,{backgroundColor:c.primary,opacity:busy?0.65:pressed?0.82:1}]}>
            {busy?<ActivityIndicator color={c.ink}/>:<ShuffleIcon color={c.ink}/>}
            <Text style={[styles.buttonText,{color:c.ink}]}>{busy?copy.loading:copy.random}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={copy.share} accessibilityState={{disabled:!strip}} disabled={!strip} onPress={shareOriginal}
            style={({pressed})=>[styles.shareButton,{backgroundColor:c.elevated,opacity:!strip?0.4:pressed?0.82:1}]}>
            <ShareIcon color={c.primary}/>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

export default function App() {return <SafeAreaProvider><Reader /></SafeAreaProvider>}

const styles = StyleSheet.create({
  root:{flex:1},
  header:{minHeight:78,paddingHorizontal:18,paddingVertical:12,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10,borderBottomWidth:StyleSheet.hairlineWidth},
  brand:{flex:1,flexDirection:'row',alignItems:'center',gap:12},
  mark:{width:46,height:46,borderRadius:16,alignItems:'center',justifyContent:'center'},
  title:{fontSize:23,fontWeight:'800',letterSpacing:-0.8},
  eyebrow:{fontSize:9,fontWeight:'700',letterSpacing:1.6,marginTop:3},
  langGroup:{flexDirection:'row',padding:3,borderRadius:22},
  lang:{paddingHorizontal:12,paddingVertical:9,borderRadius:19,minWidth:42,alignItems:'center'},
  scroll:{paddingVertical:16,paddingHorizontal:16},
  intro:{fontSize:13,lineHeight:20,paddingHorizontal:2},
  card:{borderRadius:22,borderWidth:1,overflow:'hidden',gap:8},
  cardHead:{padding:17,paddingBottom:8,gap:5},
  date:{fontSize:12,fontWeight:'600',letterSpacing:0.3},
  comicTitle:{fontSize:23,fontWeight:'800',letterSpacing:-0.5},
  creditArea:{padding:15,paddingTop:7,alignItems:'center',gap:2},
  placeholder:{minHeight:340,borderRadius:22,borderWidth:1,justifyContent:'center',alignItems:'center',gap:16},
  notice:{borderRadius:16,padding:16,borderWidth:1,alignItems:'center'},
  footer:{padding:16,paddingTop:12,borderTopWidth:StyleSheet.hairlineWidth,alignItems:'center'},
  footerActions:{flexDirection:'row',gap:10,alignItems:'center'},
  shareButton:{width:59,height:59,borderRadius:20,alignItems:'center',justifyContent:'center'},
  shareIcon:{width:24,height:24},
  shareLine:{position:'absolute',left:3,width:18,height:2,borderRadius:1},
  shareDot:{position:'absolute',width:6,height:6,borderRadius:3},
  randomButton:{flex:1,minHeight:59,borderRadius:20,justifyContent:'center',alignItems:'center',flexDirection:'row',gap:10,paddingHorizontal:16},
  buttonText:{fontSize:17,fontWeight:'800',includeFontPadding:false,flexShrink:1,textAlign:'center'},
});
