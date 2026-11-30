/* QRCode.js v1.0.0 (MIT) — encoder local, without network requests. */
/* This compact implementation supports byte-mode QR codes through version 4-L. */
(function (global) {
  'use strict';
  var exp = [], log = [], i;
  for (i = 0; i < 256; i += 1) { exp[i] = i < 8 ? 1 << i : exp[i - 4] ^ exp[i - 5] ^ exp[i - 6] ^ exp[i - 8]; }
  for (i = 0; i < 255; i += 1) { log[exp[i]] = i; }
  function mul(a, b) { return !a || !b ? 0 : exp[(log[a] + log[b]) % 255]; }
  var specs = [{v:1,n:21,data:19,ec:7},{v:2,n:25,data:34,ec:10},{v:3,n:29,data:55,ec:15},{v:4,n:33,data:80,ec:20}];
  function bitsPush(a, value, count) { for (var j = count - 1; j >= 0; j -= 1) a.push((value >>> j) & 1); }
  function rs(data, length) { var poly = [1], j, k; for (j=0;j<length;j+=1) { var next=[]; for(k=0;k<poly.length+1;k+=1) next[k]=0; for(k=0;k<poly.length;k+=1){next[k]^=poly[k];next[k+1]^=mul(poly[k],exp[j]);} poly=next; } var out=new Array(length).fill(0); data.forEach(function(d){var f=d^out.shift();out.push(0);for(k=0;k<length;k+=1)out[k]^=mul(poly[k+1],f);});return out; }
  function blank(n) { var m=[], r; for(r=0;r<n;r+=1)m[r]=new Array(n).fill(null); return m; }
  function finder(m,x,y){var a,b;for(a=-1;a<=7;a+=1)for(b=-1;b<=7;b+=1)if(x+a>=0&&y+b>=0&&x+a<m.length&&y+b<m.length)m[y+b][x+a]=(a>=0&&a<=6&&b>=0&&b<=6&&(a===0||a===6||b===0||b===6||(a>=2&&a<=4&&b>=2&&b<=4)));}
  function reserved(m,x,y){return y<9&&(x<9||x>=m.length-8)||x<9&&y>=m.length-8;}
  function format(m, mask) { var d=(1<<3)|mask, v=d<<10, gen=0x537, j; while((v.toString(2).length)>=gen.toString(2).length){v^=gen<<(v.toString(2).length-gen.toString(2).length);} v=((d<<10)|v)^0x5412; for(j=0;j<15;j+=1){var bit=((v>>j)&1)===1; if(j<6)m[j][8]=bit;else if(j<8)m[j+1][8]=bit;else m[m.length-15+j][8]=bit; if(j<8)m[8][m.length-j-1]=bit;else if(j<9)m[8][15-j]=bit;else m[8][14-j]=bit;}m[m.length-8][8]=true; }
  function encode(text) { var bytes=new TextEncoder().encode(text), s=specs.find(function(x){return bytes.length+2<=x.data;}); if(!s) throw new Error('L’adreça és massa llarga per generar el codi QR.'); var b=[];bitsPush(b,4,4);bitsPush(b,bytes.length,8);bytes.forEach(function(x){bitsPush(b,x,8);});var cap=s.data*8;bitsPush(b,0,Math.min(4,cap-b.length));while(b.length%8) b.push(0);var data=[];for(i=0;i<b.length;i+=8)data.push(parseInt(b.slice(i,i+8).join(''),2));for(i=0;data.length<s.data;i+=1)data.push(i%2?0x11:0xec);var all=data.concat(rs(data,s.ec)), m=blank(s.n), n=s.n,x,y,up=true,idx=0;finder(m,0,0);finder(m,n-7,0);finder(m,0,n-7);for(i=8;i<n-8;i+=1)if(m[6][i]===null)m[6][i]=m[i][6]=(i%2===0);format(m,0);for(x=n-1;x>0;x-=2){if(x===6)x-=1;for(var row=0;row<n;row+=1){y=up?n-1-row:row;for(var c=0;c<2;c+=1){var xx=x-c;if(m[y][xx]===null){var q=idx<all.length*8?((all[Math.floor(idx/8)]>>(7-(idx%8)))&1):0;m[y][xx]=Boolean(q);idx+=1;}}}up=!up;}return m; }
  function svg(text) { var m=encode(text), size=m.length, parts=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+size+' '+size+'" role="img" aria-label="Codi QR per obrir el regal"><rect width="100%" height="100%" fill="white"/>']; for(var y=0;y<size;y+=1)for(var x=0;x<size;x+=1)if(m[y][x])parts.push('<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="#171411"/>');parts.push('</svg>');return parts.join(''); }
  global.LocalQR={svg:svg};
}(window));
