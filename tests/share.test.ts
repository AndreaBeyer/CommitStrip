import {test} from 'node:test';
import assert from 'node:assert/strict';
import {shareComicLink} from '../src/share.ts';

test('shares exactly the currently displayed permalink, not an image or title',async()=>{
  const calls:{message:string}[]=[];
  const share=async(content:{message:string})=>{calls.push(content);};
  await shareComicLink(null,share);
  await shareComicLink({link:'https://www.commitstrip.com/fr/2019/04/01/one/'},share);
  await shareComicLink({link:'https://www.commitstrip.com/en/2019/04/01/two/'},share);
  assert.deepEqual(calls,[{message:'https://www.commitstrip.com/fr/2019/04/01/one/'},{message:'https://www.commitstrip.com/en/2019/04/01/two/'}]);
});
test('share errors can be handled independently of comic loading',async()=>{
  await assert.rejects(shareComicLink({link:'https://www.commitstrip.com/en/2019/04/01/one/'},async()=>{throw new Error('share failed');}),/share failed/);
});
