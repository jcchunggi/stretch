// How much of an MP3 clip holds sound: the share of its frames with more than a few bits of audio in them. A silent clip gives 0.
// Needed because the encoder once wrote perfectly valid files of silence, and length and file size looked right
module.exports=b=>{let i=0,all=0,full=0;const rate=[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160];while(i+8<b.length){if(b[i]!==0xff||(b[i+1]&0xe6)!==0xe2&&(b[i+1]&0xe6)!==0xf2){i++;continue}const kb=rate[b[i+2]>>4],R=[22050,24000,16000][b[i+2]>>2&3],len=Math.floor(72000*kb/R)+(b[i+2]>>1&1),at=i+4+((b[i+1]&1)?0:2);if(!kb||!R){i++;continue}
 // MPEG-2, one channel: 8 bits of pointer, 1 private bit, then 12 bits saying how much audio data follows
 const bits=(b[at+1]&0x7f)<<5|b[at+2]>>3;all++;if(bits>60)full++;i+=len}return all?full/all:0};
