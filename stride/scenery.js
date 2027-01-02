// Stride's trail is a 360 × 102 pixel landscape. Each plane is painted once,
// then sampled at its own speed. All details are anchored in world coordinates.
export const trails = (() => {
  const W=360,H=102,world=560;
  const depth=[.045,.115,.21,.33,.47,.64];
  const light=[
    {sky:['#9aaddb','#bcc6e7','#edcede','#ffdac7'],cloud:['#e8aeb7','#f7c9c6','#ffdfcd','#fff5d5'],tint:'#d88da4',alpha:.14},
    {sky:['#419edb','#75c6eb','#abe0ef','#fef2cb'],cloud:['#9cd0e1','#c4e5ec','#e9f7ed','#fffde5'],tint:'#bee3ef',alpha:0},
    {sky:['#867ab2','#d18ea9','#f8a08d','#ffcf83'],cloud:['#c47498','#e9919b','#ffb99f','#ffe5b4'],tint:'#ee8065',alpha:.2},
    {sky:['#182748','#333b69','#665485','#ac739a'],cloud:['#41416c','#5b5683','#746897','#a697bc'],tint:'#242752',alpha:.6}
  ];
  function surface(width=world){
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=H;
    return canvas.getContext('2d');
  }
  const round=Math.round;
  function rect(c,x,y,w,h,color){
    c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h));
  }
  const dot=(c,x,y,color)=>rect(c,x,y,1,1,color);
  function hash(x,y=0){
    let a=Math.imul(x+263,374761393)+Math.imul(y+1,668265263);
    a=Math.imul(a^(a>>>13),1274126177);
    return ((a^(a>>>16))>>>0)/4294967296;
  }
  function disk(c,x,y,r,col){
    const n=round(r);
    for(let dy=-n;dy<=n;dy++){
      const span=round(Math.sqrt(n*n-dy*dy));
      rect(c,x-span,y+dy,span*2+1,1,col);
    }
  }
  // A stepped bank of cumulus. Each tuft has a shaded base and a lit rim.
  function cloud(c,x,base,w,h,colors,seed){
    const [shadow,mid,light,edge]=colors;
    const height=Array(w).fill(0);
    const cells=[[.12,.1,.28],[.24,.13,.48],[.36,.14,.65],[.5,.15,1],[.65,.16,.68],[.77,.12,.44],[.9,.1,.25]];
    for(const [center,radius,size] of cells){
      const cx=center*w,rad=radius*w;
      for(let i=0;i<w;i++){
        const d=(i-cx)/rad;
        if(Math.abs(d)>1)continue;
        const peak=h*size*(.82+.28*hash(seed,round(cx)));
        height[i]=Math.max(height[i],round(peak*Math.sqrt(1-d*d)));
      }
    }
    for(let i=0;i<w;i++){
      const top=height[i],left=height[Math.max(0,i-3)];
      if(top<1)continue;
      const y=base-top;
      rect(c,x+i,y,1,top,mid);
      const bright=round(top*(i<w*.45 ? .64 : .32)+hash(i>>2,seed)*2);
      rect(c,x+i,y,1,Math.min(top,bright),light);
      if(left<top||i<w*.42)rect(c,x+i,y,1,Math.min(top,Math.max(1,round(top*.2))),edge);
      const fall=round(top*(.22+.13*Math.sin(i/7)));
      if(fall>0)rect(c,x+i,base-fall,1,fall,shadow);
    }
    rect(c,x-5,base-1,w+15,1,light);
    rect(c,x+w*.24,base+2,w*.62,1,shadow);
    rect(c,x+w*.7,base+4,w*.42,1,mid);
  }
  function sky(c,phase,theme){
    const p=light[phase],bands=[0,19,34,48,66];
    for(let j=0;j<4;j++){
      const y=bands[j],end=bands[j+1];
      rect(c,0,y,world,H-y,p.sky[j]);
      if(j<3){
        // Quiet color steps keep the sky clear behind the busier, darker foliage.
        for(let row=0;row<6;row++){
          c.globalAlpha=(row+1)/7;
          rect(c,0,end-6+row,world,1,p.sky[j+1]);
        }
        c.globalAlpha=1;
      }
    }
    if(phase===3)for(let i=0;i<92;i++){
      const x=round(hash(i,18)*world), y=round(hash(i,57)*42);
      dot(c,x,y,i%4?'#bfc7e5':'#fff8d4');
      if(i%13===0){rect(c,x-1,y,3,1,'#fff8d4');rect(c,x,y-1,1,3,'#fff8d4')}
    }
    const banks=[[0,39,82,26],[105,22,49,10],[175,40,102,25],[297,26,42,8],[353,44,92,22],[472,26,73,15]];
    for(const [x,y,w,h] of banks){
      const alt=theme===2?6:theme===1?2:0;
      cloud(c,x,y+alt,w,phase===3?h*.55:h,p.cloud,x+theme*17);
    }
    for(const [x,y,w] of [[34,11,30],[150,31,26],[246,13,25],[322,15,31],[412,19,18],[499,8,30]]){
      rect(c,x,y,w,1,p.cloud[2]);rect(c,x+4,y-1,w*.46,1,p.cloud[3]);
    }
    if(phase!==3)for(const [x,y] of [[132,28],[141,25],[151,29],[413,22],[421,20]]){
      const col=theme===1?'#456d94':'#777a9e';
      rect(c,x,y,2,1,col);dot(c,x+2,y+1,col);rect(c,x+3,y,2,1,col);
    }
  }
  // Piecewise silhouettes, with little rock faces breaking up the long edges.
  function profile(points,grain=0){
    const ys=[];
    for(let j=1;j<points.length;j++){
      const [a,y0]=points[j-1],[b,y1]=points[j];
      for(let x=a;x<b;x++){
        const rough=grain*(hash(x>>1,j)+hash(x>>2,j+2)-1);
        ys[x]=round(y0+(y1-y0)*(x-a)/(b-a)+rough);
      }
    }
    return ys;
  }
  function ridge(c,points,colors,style='hills'){
    const [base,shade,sun,highlight]=colors;
    const ys=profile(points,style==='hills'?1.25:2.7);
    for(let x=0;x<world;x++){
      const y=ys[x];
      rect(c,x,y,1,H-y,base);
      const slope=ys[Math.min(world-1,x+4)]-ys[Math.max(0,x-4)];
      if(style==='hills'){
        const ledge=round(3+Math.sin(x/9)*2+hash(x>>2,8)*3);
        rect(c,x,y,1,ledge,sun);
        if(hash(x>>1,20)>.6)rect(c,x,y,1,1,highlight);
        rect(c,x,y+ledge+round(4+Math.sin(x/7)*3),1,3+hash(x>>2,3)*8,shade);
      }else{
        const rise=Math.max(0,56-y);
        const face=round(5+rise*.35+hash(x>>2,5)*3+Math.sin(x/6)*2);
        const lit=ys[Math.min(world-1,x+8)]<ys[Math.max(0,x-8)];
        const cap=round(1+rise*.13+hash(x>>2,14)*1.5);
        for(let j=0;j<face;j++){
          const u=x+j*(lit?1:-1);
          const v=y+j;
          const vein=hash(u>>2,v>>2);
          const stripe=(u+round(Math.sin(v*.4)*1.5))%11;
          if(j<cap&&lit&&slope<-1)dot(c,x,v,highlight);
          else if(lit&&stripe<3&&vein>.34)dot(c,x,v,highlight);
          else if(vein>.18||j<3)dot(c,x,v,lit?sun:shade);
        }
        if(lit&&x%3===0)rect(c,x,y+face,1,2,sun);
      }
    }
    return ys;
  }
  function pine(c,x,base,h,colors){
    const [dark,mid,sun,tip]=colors;
    const y=base-h;
    const size=Math.max(2,round(h/4.3));
    rect(c,x-1,y+1,h>27?3:2,h,dark);
    if(h>22)rect(c,x-1,y+h*.53,1,h*.46,mid);
    const levels=Math.max(4,round(h/5));
    for(let j=0;j<levels;j++){
      const top=y+round(j*h*.68/levels), w=Math.max(2,round(size*(.45+.8*j/levels)));
      const span=Math.max(4,round(h*.27));
      for(let i=0;i<span;i++){
        const a=round(w*(i/span)*(.8+hash(j,i+x)*.52));
        const b=round(w*(i/span)*(.75+hash(j+22,i+x)*.72));
        rect(c,x-a,top+i,1+a+b,1,dark);
        if(i>0)rect(c,x-a,top+i,a+1,1,mid);
        if(a>1&&hash(i,x+j)>.28)rect(c,x-a,top+i,round(a*.55),1,sun);
        if(a>2&&hash(i,x+j)>.72)dot(c,x-a,top+i,tip);
        if(b>3&&hash(i,j-x)>.45)rect(c,x+2,top+i,2,1,mid);
      }
    }
    dot(c,x,y,mid);
  }
  function grass(c,ys,colors,flowers=true){
    const [dark,mid,sun,tip]=colors;
    for(let x=0;x<world;x++){
      const y=ys[x], h=round(1+hash(x,32)*3+hash(x>>3,7)*3);
      rect(c,x,y-h,1,h+5,hash(x,3)>.4?mid:dark);
      if(hash(x,8)>.3)rect(c,x,y-h,1,2,sun);
      if(hash(x,23)>.74)dot(c,x,y-h-1,tip);
      if(hash(x,17)>.45)rect(c,x,y+2,1,2,dark);
    }
    if(flowers)for(let i=0;i<21;i++){
      const a=round(hash(i,7)*world);
      const col=['#ffbe82','#ffd9a6','#ee9181','#ffebba'][i%4];
      for(let j=0;j<6;j++){
        const x=Math.min(world-1,a+round(hash(j,i)*12));
        const y=ys[x]-round(hash(i,j+13)*5);
        dot(c,x,y,col);if(j%3===0)dot(c,x+1,y,col);
      }
    }
  }
  const fir=['#103e49','#145856','#267c63','#58a66c'];
  const meadow=['#205947','#34855a','#7bb459','#c3db73'];
  function cascades(c,layer){
    if(layer===0)ridge(c,[[0,48],[31,37],[76,51],[107,42],[125,32],[139,36],[171,48],[205,53],[231,40],[264,33],[283,42],[308,51],[347,41],[368,32],[399,49],[431,42],[474,32],[513,52],[537,38],[560,46]],['#b5b8dc','#a6a9d1','#c7c8eb','#dbd8f0'],'peaks');
    if(layer===1)ridge(c,[[0,64],[31,55],[56,50],[77,57],[87,53],[109,58],[142,50],[183,61],[218,51],[244,57],[271,47],[297,56],[309,52],[347,61],[380,52],[419,59],[444,47],[479,58],[507,51],[560,62]],['#79b4ce','#719cbe','#9bd0dc','#d7eeed'],'peaks');
    if(layer===2)ridge(c,[[0,62],[28,68],[72,59],[96,63],[137,72],[174,65],[203,59],[238,65],[266,71],[314,61],[357,70],[396,63],[423,61],[487,70],[531,61],[560,65]],['#5e9ba6','#4a829a','#6eb4ac','#8ed1c1']);
    if(layer===3){
      const ys=ridge(c,[[0,72],[37,77],[85,68],[131,78],[192,72],[229,76],[257,67],[322,75],[366,70],[437,76],[492,67],[560,74]],['#347e76','#226669','#4d9982','#83bc89']);
      for(let x=0;x<world;x+=5)pine(c,x,ys[x]+5,round(5+hash(x,7)*8),['#296f6a','#3a8678','#4b9884','#60a486']);
    }
    if(layer===4){
      const ys=profile([[0,83],[46,86],[114,80],[167,85],[235,84],[281,80],[340,85],[400,81],[485,84],[560,80]],1.4);
      for(let x=0;x<world;x++)rect(c,x,ys[x],1,H-ys[x],fir[0]);
      for(const [x,h] of [[5,31],[52,34],[77,19],[112,43],[139,23],[195,15],[241,34],[260,21],[308,41],[333,19],[377,33],[438,22],[477,38],[507,18],[542,36]])pine(c,x,ys[x]+1,h,fir);
      grass(c,ys,meadow);
    }
  }
  function coast(c,layer,phase){
    if(layer===0)ridge(c,[[0,49],[28,45],[45,48],[76,40],[87,39],[126,49],[185,43],[215,46],[251,36],[288,46],[302,42],[343,50],[411,42],[465,45],[482,37],[526,46],[560,44]],['#8db5cf','#7fa3c5','#b5d5e4','#e3f2f4'],'peaks');
    if(layer===1){
      rect(c,0,51,world,38,'#65afc8');
      rect(c,0,51,world,2,'#aadae5');
      for(let i=0;i<250;i++){
        const x=round(hash(i,1)*world),y=53+round(hash(i,32)*32);
        const len=round(3+hash(i,4)*(y-47)*.44);
        rect(c,x,y,len,1,['#8ed5da','#a7e0df','#4b91b7','#76c4d2'][i%4]);
        if(i%4===0)rect(c,x+1,y-1,round(len*.45),1,'#e0f1e3');
      }
      for(const [x,y] of [[85,63],[320,59],[425,65]]){
        rect(c,x-8,y,16,1,'#274763');rect(c,x-6,y+1,11,1,'#d87e5a');
        rect(c,x,y-16,1,16,'#4c6879');
        for(let j=0;j<14;j++)rect(c,x-1-j*.5,y-15+j,1+j*.5,1,j>11?'#ffd6ab':'#fffbe7');
        for(let j=0;j<9;j++)rect(c,x+2,y-10+j,1+j*.4,1,'#d6e4e6');
        rect(c,x-10,y+2,22,1,'#b6e6ed');
      }
    }
    if(layer===2){
      const x=224;
      ridge(c,[[0,95],[158,90],[176,79],[188,75],[208,65],[237,66],[259,75],[283,83],[308,94],[560,93]],['#547c82','#426a79','#7cb390','#acd09d']);
      for(let j=0;j<33;j++){
        const w=5+Math.floor(j/10);
        rect(c,x-w,33+j,w*2+1,1,j<7||j>=18&&j<25?'#dc594a':'#fff2db');
        rect(c,x+w-3,33+j,4,1,j<7||j>=18&&j<25?'#b3494d':'#c0cdcf');
      }
      rect(c,x-8,23,17,10,'#233f58');rect(c,x-6,25,13,5,'#ffdf7b');
      for(let i=-4;i<=4;i+=4)rect(c,x+i,25,1,6,'#7c5560');
      rect(c,x-10,31,21,2,'#26364f');rect(c,x-2,59,4,7,'#315370');
      for(let i=0;i<7;i++)rect(c,x-i,16+i,i*2+1,1,i<4?'#bd4945':'#843b48');
      rect(c,x,13,1,4,'#283850');
      if(phase===3){
        c.globalAlpha=.43;
        for(let i=0;i<104;i++)rect(c,x+7+i,27-i*.06,1,2+i*.12,'#fff5ca');
        c.globalAlpha=1;
      }
    }
    if(layer===3)ridge(c,[[0,79],[42,74],[78,79],[142,86],[188,80],[230,84],[277,75],[310,84],[372,74],[419,78],[489,70],[560,80]],['#488a72','#31736f','#7bb774','#98cb7e']);
    if(layer===4)grass(c,profile([[0,84],[44,82],[136,87],[217,84],[288,86],[350,82],[463,85],[560,82]],1.3),meadow);
  }
  function desert(c,layer){
    const mesas=[
      [[-9,42,49],[50,36,17],[121,41,68],[226,35,24],[297,41,40],[377,33,28],[450,46,44],[515,36,21]],
      [[19,54,44],[73,44,18],[151,50,23],[210,52,42],[315,48,16],[371,57,66],[482,52,32],[530,46,18]]
    ];
    if(layer<2){
      const [rock,shade,light,edge]=layer===0?['#c58d95','#ad7587','#dea099','#f6c1a4']:['#c66c56','#a65b5f','#e18d62','#ffd28b'];
      for(const [x,y,w] of mesas[layer]){
        for(let j=0;j<89-y;j++){
          const spread=round(Math.max(0,j-11)*.68+hash(j>>1,x)*1.6);
          const row=y+j;
          rect(c,x-spread,row,w+2*spread,1,j<2?edge:rock);
          rect(c,x+w-6+round(spread*.3),row,6+round(spread*.7),1,shade);
          if(j>1)rect(c,x-spread,row,round(3+hash(j>>2,x)*3),1,light);
          if(j===5||j===11||j===23)rect(c,x-spread,row,w+2*spread,1,light);
          if(j<25)for(let i=6;i<w-4;i+=7){
            if(hash(i,x)>.38)rect(c,x+i+round(j*.16),row,1+round(hash(i,x+1)*3),1,hash(i,x+2)>.5?shade:light);
          }
        }
      }
    }
    if(layer===2)ridge(c,[[0,66],[44,59],[99,66],[125,63],[175,72],[220,60],[258,65],[290,63],[360,68],[392,62],[435,67],[485,60],[560,69]],['#bf6551','#a05048','#e79062','#f8bb73']);
    if(layer===3)ridge(c,[[0,75],[46,82],[93,70],[155,80],[196,75],[235,80],[298,74],[340,79],[398,73],[459,79],[518,74],[560,81]],['#b45d47','#934949','#d37952','#efb86e']);
    if(layer===4){
      const ys=profile([[0,82],[66,85],[147,81],[204,87],[310,82],[416,85],[560,83]],1.5);
      for(const [x,h] of [[9,31],[49,16],[103,29],[191,17],[247,33],[304,23],[368,32],[448,17],[487,37],[532,21]]){
        const y=ys[x]-h;
        const trunk='#315a54',green='#447966',light='#75a56d';
        rect(c,x-2,y,5,h,trunk);rect(c,x-1,y-2,3,2,trunk);rect(c,x-1,y,2,h,green);
        rect(c,x-1,y+1,1,h-5,light);
        for(const sign of [-1,1]){
          const bx=x+sign*7,by=y+round(h*(sign===1 ? .4 : .23));
          const span=round(h*.38);
          rect(c,bx-1,by,3,span,trunk);rect(c,bx,by-1,1,1,green);
          rect(c,bx-1,by+1,1,span-1,light);
          rect(c,Math.min(x,bx),by+span-3,8,3,trunk);
          rect(c,Math.min(x,bx),by+span-3,7,1,green);
        }
      }
      grass(c,ys,['#744543','#a96543','#d89151','#ffce79'],false);
    }
  }
  function city(c,layer,phase){
    if(layer===0)ridge(c,[[0,46],[35,38],[81,46],[145,36],[193,42],[252,34],[344,55],[398,38],[470,47],[520,36],[560,45]],['#a29ac8','#9082b6','#b1b5d1','#d8d5e6'],'peaks');
    if(layer===1||layer===2){
      for(let x=0;x<world;){
        const w=round(8+hash(x,layer)*17),h=round(12+hash(x,4)*34);
        const y=(layer===1?65:80)-h;
        const [base,shaded,glint]=layer===1?['#7793b1','#6d7fa3','#97b2c6']:['#475c83','#3e4c70','#7489a4'];
        rect(c,x,y,w,H-y,base);rect(c,x+w*.62,y,w*.38,H-y,shaded);
        rect(c,x,y,w,2,glint);rect(c,x+2,y-3,w*.45,3,base);
        if(hash(x,3)>.45)rect(c,x+4,y-8,1,7,shaded);
        for(let j=4;j<h;j+=4)for(let k=2;k<w-1;k+=4){
          if(hash(x+j,k)>.23)rect(c,x+k,y+j,2,2,phase===3&&hash(x+j,k)>.55?'#ffe499':glint);
        }
        x+=w+round(hash(x,7)*4);
      }
      if(layer===2){
        const x=142;
        rect(c,x,7,1,19,'#344667');rect(c,x-6,21,13,3,'#324663');rect(c,x-12,24,25,3,'#384260');
        rect(c,x-10,27,21,2,'#ffdba2');rect(c,x-7,29,15,3,'#364660');
        for(let i=0;i<52;i++){
          const span=2+round((i-26)**2/148);
          rect(c,x-span,32+i,2,1,'#374966');rect(c,x+span-1,32+i,2,1,'#374966');
        }
        rect(c,x,32,1,50,'#293958');
      }
    }
    if(layer===3){
      rect(c,0,77,world,12,'#526686');
      for(let i=0;i<43;i++)rect(c,i*14,76+i%3,10,1,'#a9b7c8');
    }
    if(layer===4){
      for(const [x,h] of [[3,14],[82,19],[165,17],[260,18],[350,21],[428,17],[511,19]])pine(c,x,86,h,fir);
      grass(c,profile([[0,83],[73,84],[169,84],[245,83],[301,85],[463,82],[560,85]],1.4),meadow);
      for(let x=35;x<world;x+=119){
        rect(c,x,48,2,40,'#232a42');rect(c,x-4,45,10,2,'#263452');rect(c,x-3,47,8,5,'#ffe6a2');
        rect(c,x-5,52,12,2,'#313454');rect(c,x-2,81,6,6,'#253648');
      }
    }
  }

  const landscape=[cascades,coast,desert,city];
  function build(theme,phase){
    const layers=depth.map(()=>surface());
    sky(layers[0],phase,theme);
    const p=light[phase];
    for(let i=0;i<5;i++){
      const c=layers[i+1];
      landscape[theme](c,i,phase);
      if(p.alpha){
        c.globalCompositeOperation='source-atop';
        c.globalAlpha=p.alpha;
        rect(c,0,0,world,H,p.tint);
        c.globalAlpha=1;
        c.globalCompositeOperation='source-over';
      }
    }
    const ground=surface(W);
    const earth=theme===2?'#e6ad77':'#d9ad80';
    rect(ground,0,85,W,3,theme===2?'#744543':'#163c40');
    rect(ground,0,88,W,H-88,earth);
    rect(ground,0,88,W,2,'#ffdfac');
    for(let i=0;i<80;i++){
      const x=round(hash(i,84)*W),y=91+round(hash(i,46)*9);
      rect(ground,x,y,1+round(hash(i,9)*3),1,i%3?'#c7956d':'#e9c092');
    }
    if(phase===3){
      ground.globalAlpha=.32;
      rect(ground,0,85,W,H-85,'#252348');
      ground.globalAlpha=1;
    }
    return {layers,ground};
  }
  function celestial(c,phase,offset){
    const t=Math.min(2,phase), x=76+94*t-offset*depth[0];
    const y=17+10*(t-1)**2+Math.max(0,phase-2)*36;
    const radius=Math.round(10+4*Math.abs(t-1));
    c.globalAlpha=Math.min(1,3-phase);
    disk(c,x,y,radius,'#fff9d5');
    if(phase>2){
      c.globalAlpha=phase-2;
      const mx=282-offset*depth[0];
      disk(c,mx,22,12,'#fff9d5');disk(c,mx+5,18,11,'#333b69');
    }
    c.globalAlpha=1;
  }
  function drawScene(c,scene,offset){
    for(let i=0;i<depth.length;i++){
      const start=Math.round(offset*depth[i]);
      c.drawImage(scene.layers[i].canvas,start,0,W,H,0,0,W,H);
      if(i===0)celestial(c,offset/99,offset);
    }
    c.drawImage(scene.ground.canvas,0,0);
  }
  function flags(c,completed){
    for(let j=1;j<=3;j++){
      const x=37+j*99,top=41,lit=j<=completed;
      rect(c,x,top,2,89-top,'#143430');
      for(let k=0;k<3;k++)rect(c,x+2,top+k*3,10-k*2,3,lit?'#ffde5d':'#fff8dc');
      if(lit)rect(c,x-4,85,10,4,'#ffde5d');
    }
  }
  function route(week){
    const number=Math.round((Date.parse(week)-Date.UTC(2026,11,28))/604800000);
    return (number%landscape.length+landscape.length)%landscape.length;
  }
  let theme,cache=[],blend;
  function draw(c,week,offset,completed){
    const routeId=route(week);
    if(theme!==routeId){theme=routeId;cache=[]}
    const phase=Math.max(0,Math.min(3,offset/99));
    const from=Math.floor(phase),to=Math.ceil(phase);
    cache[from]??=build(theme,from);
    drawScene(c,cache[from],offset);
    if(from!==to){
      cache[to]??=build(theme,to);
      blend??=surface(W);
      drawScene(blend,cache[to],offset);
      c.globalAlpha=phase-from;
      c.drawImage(blend.canvas,0,0);
      c.globalAlpha=1;
    }
    flags(c,completed);
  }
  return {draw,route};
})();
