import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseStrip, createStripReader, decodeHtml} from '../src/commitstrip.ts';

const fixture = (id:number, markup='<img class="wp-image" src="https://www.commitstrip.com/wp-content/uploads/2019/04/Strip.jpg" width="650" height="920">') => ({
  id,link:'https://www.commitstrip.com/2019/04/01/example/',title:{rendered:'Test &amp; &#8230;'},date:'2019-04-01T10:00:00',content:{rendered:markup},
});

test('parses official comic and preserves French source and dimensions',()=>{
  const comic=parseStrip(fixture(1),'fr')!;
  assert.equal(comic.title,'Test & …');assert.equal(comic.link,'https://www.commitstrip.com/fr/2019/04/01/example/');
  assert.deepEqual(comic.images[0],{uri:'https://www.commitstrip.com/wp-content/uploads/2019/04/Strip.jpg',width:650,height:920});
  assert.equal(decodeHtml('A &#x2019; test'),'A ’ test');
});
test('rejects offsite images and malformed links',()=>{
  assert.equal(parseStrip(fixture(1,'<img src="https://evil.example/Strip.jpg">'),'fr'),null);
  assert.equal(parseStrip({...fixture(1),link:'https://commitstrip.com.evil.example/2019/04/01/x'},'fr'),null);
  assert.equal(parseStrip(fixture(1,'<p>Text only</p>'),'en'),null);
});
test('does not repeat the visible strip and skips articles without images',async()=>{
  const data=[fixture(1),fixture(2,'<p>Text only</p>'),fixture(3)];
  const pages:number[]=[];
  const reader=createStripReader(async(_lang,page)=>{pages.push(page);return {total:3,posts:[data[page-1]]}},()=>0);
  const result=await reader('en',[1]);
  assert.equal(result.id,3); assert.deepEqual(pages,[1,1,2,3]);assert.equal(result.link,'https://www.commitstrip.com/en/2019/04/01/example/');
});
test('failed network surfaces the error, not a fictional comic',async()=>{
  const reader=createStripReader(async()=>{throw new Error('offline')});
  await assert.rejects(reader('fr'),/offline/);
});
