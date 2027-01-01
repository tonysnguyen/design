// The week sets the route. Progress changes its light, not the calendar date.
const trails = (() => {
  const W=360,H=115,world=560;
  const themes=['Cascades','Coast','Red rock','Skyline'];
  const light=[
    ['#f58b83','#ffe5ad','#fff7cf','#ffb998', '#77467c',.12],
    ['#65c0ed','#fff1ce','#fffde1','#fffef3', '#b7edff',.08],
    ['#e77754','#ffe495','#fff3b1','#ffb085', '#c55348',.22],
    ['#23284e','#9760a2','#fff9d5','#d09ccd', '#181842',.53]
  ];
  const colors=[
    ['#c48a94','#817e9d','#507484','#2d6058','#19483f','#e1b589'],
    ['#85b4ca','#4f9dba','#32778e','#246779','#194c57','#f0c292'],
    ['#dda28a','#bc6862','#95484a','#783e3b','#553635','#efb67a'],
    ['#b296b5','#647fa4','#435885','#34436b','#202f47','#c6a691']
  ];
  function surface(width=world){
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=H;
    return canvas.getContext('2d');
  }
  function rect(c,x,y,w,h,col){
    c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function disk(c,x,y,r,col){
    for(let dy=-r;dy<=r;dy++){
      const half=Math.round(Math.sqrt(r*r-dy*dy));
      rect(c,x-half,y+dy,half*2+1,1,col);
    }
  }
  function sky(c,phase,theme){
    const [top,bottom,sun,cloud]=light[phase];
    const grad=c.createLinearGradient(0,0,0,84);
    grad.addColorStop(0,top);grad.addColorStop(1,bottom);
    rect(c,0,0,world,H,grad);
    if(phase===3){
      for(let i=0;i<54;i++){
        const sx=(i*97+35)%world,sy=3+(i*29)%43;
        rect(c,sx,sy,1,1,i%2?'#ffffdb':'#dbbceb');
        if(i%9===0){
          rect(c,sx-1,sy,3,1,sun);rect(c,sx,sy-1,1,3,sun);
        }
      }
    }
    c.globalAlpha=phase===3?.24:.72;
    for(const [cx,cy,w] of [[1,17,46],[100,27,36],[202,11,47],[321,32,31],[381,15,63],[498,26,36]]){
      rect(c,cx,cy,w,3,cloud);rect(c,cx+8,cy-4,Math.floor(w*.58),4,cloud);
      rect(c,cx+16,cy-7,Math.floor(w*.29),3,cloud);
    }
    c.globalAlpha=1;
    if(theme===1){
      for(let i=0;i<3;i++){
        const bx=113+i*12,by=19+i%2*5;
        rect(c,bx,by,3,1,'#34485f');rect(c,bx+2,by+1,3,1,'#34485f');rect(c,bx+5,by,3,1,'#34485f');
      }
    }
  }
  function pine(c,x,base,h,col){
    rect(c,x-1,base-h,2,h,col);
    for(let j=0;j<3;j++){
      const top=base-h+j*h*.21;
      for(let y=0;y<h*.54;y+=2){
        const w=Math.round(y*.46);
        rect(c,x-w,top+y,2*w+1,2,col);
      }
    }
  }
  function ridge(c,points,col,snow=false){
    for(let i=1;i<points.length;i++){
      const [x0,y0]=points[i-1],[x1,y1]=points[i];
      for(let x=x0;x<x1;x++){
        const y=Math.round(y0+(y1-y0)*(x-x0)/(x1-x0)+Math.sin(x/4)*1.2);
        rect(c,x,y,1,H-y,col);
        if(snow&&y<39)rect(c,x,y,1,Math.max(1,39-y+Math.round(Math.sin(x/3)*3)),'#fff3df');
      }
    }
  }
  function cascades(c,layer,p){
    if(layer===0)ridge(c,[[0,54],[48,31],[72,46],[115,19],[142,43],[182,26],[217,47],[249,32],[284,53],[338,19],[387,46],[428,27],[490,54],[530,22],[560,36]],p[0],true);
    if(layer===1)ridge(c,[[0,45],[67,65],[132,47],[165,59],[210,45],[270,64],[300,47],[370,67],[445,45],[530,64],[560,56]],p[1]);
    if(layer===2){
      for(let x=0;x<world;x+=2){
        const y=Math.round(69+6*Math.sin(x/26));
        rect(c,x,y,2,30,p[2]);
        if(x%6===0)pine(c,x,y+2,5+Math.round(6*Math.sin(x*7)**2),p[2]);
      }
    }
    if(layer===3)for(let x=0;x<world;x+=8){
      const h=8+Math.round(8*Math.cos(x/26)**2+7*Math.sin(x*2)**2);
      pine(c,x,87,h,p[3]);
    }
    if(layer===4)for(const [x,h] of [[7,43],[58,19],[162,37],[205,25],[325,42],[340,31],[412,20],[499,38]])pine(c,x,89,h,p[4]);
  }
  function coast(c,layer,p,phase){
    if(layer===0)ridge(c,[[0,43],[25,48],[56,52],[72,49],[118,54],[152,40],[205,50],[250,52],[280,46],[325,55],[386,44],[415,49],[472,37],[560,52]],p[0]);
    if(layer===1){
      rect(c,0,53,world,38,p[1]);
      for(let i=0;i<100;i++){
        const x=(i*73+11)%world,y=55+i*13%29;
        rect(c,x,y,6+i%14,1,i%4?'#aed9db':'#fff1ce');
      }
      for(let i=0;i<12;i++)rect(c,175+Math.sin(i*17)*14,55+i*2,8+Math.cos(i)*4,1,'#ffdc95');
      for(const [x,y] of [[75,62],[329,59],[445,64]]){
        rect(c,x-7,y,14,2,p[3]);rect(c,x,y-15,1,15,p[3]);
        for(let i=0;i<12;i++)rect(c,x-1-i*.56,y-14+i,i*.56+1,1,'#fffbde');
      }
    }
    if(layer===2){
      const x=237;
      ridge(c,[[0,92],[142,90],[169,75],[206,64],[248,64],[271,74],[309,93],[560,93]],p[2]);
      for(let i=0;i<34;i++)rect(c,x-5-i/12,32+i,11+Math.floor(i/6),1,i<8||i>=19&&i<27?'#d85237':'#fff2dc');
      rect(c,x-7,22,15,11,p[4]);rect(c,x-5,24,11,6,'#ffe481');
      rect(c,x,23,1,9,p[4]);rect(c,x-10,31,21,2,p[4]);
      for(let i=0;i<7;i++)rect(c,x-i,16+i,i*2+1,1,'#a22e2c');
      rect(c,x,13,1,4,p[4]);rect(c,x-2,59,4,7,p[4]);
      if(phase===3){
        c.globalAlpha=.45;
        for(let i=0;i<100;i++)rect(c,x+6+i,26-i*.065,1,2+i*.12,'#fff2ad');
        c.globalAlpha=1;
      }
    }
    if(layer===3)ridge(c,[[0,79],[48,71],[86,81],[133,86],[211,81],[242,83],[284,74],[350,84],[390,78],[450,88],[500,72],[560,82]],p[3]);
    if(layer===4)for(let x=0;x<world;x+=13){
      const h=4+Math.floor(8*Math.sin(x*4)**2);
      for(let i=-2;i<=2;i++)for(let j=0;j<h;j++)rect(c,x+i*j/4,88-j,2,1,p[4]);
    }
  }
  function desert(c,layer,p){
    if(layer===0||layer===1){
      const places=layer===0?[[1,38,45],[50,30,17],[128,41,60],[246,32,23],[309,40,45],[406,31,40],[490,47,36]]:[[33,51,62],[141,38,17],[170,55,27],[221,46,40],[299,59,72],[397,48,61],[529,39,18]];
      for(const [x,y,w] of places){
        for(let i=0;i<92-y;i++){
          const spread=Math.max(0,Math.floor((i-9)/2));
          const shade=i<3||i%13===0?layer?'#df8b63':'#f6c390':p[layer];
          rect(c,x-spread,y+i,w+spread*2,1,shade);
          if(i>3&&i<20)rect(c,x+w-4,y+i,4,1,p[layer+1]);
        }
      }
    }
    if(layer===2||layer===3){
      for(let x=0;x<world;x+=2){
        const y=Math.round(63+(layer-2)*12+Math.sin(x/31+layer)*6);
        rect(c,x,y,2,30,p[layer]);
      }
    }
    if(layer===4)for(const [x,h] of [[14,32],[64,15],[115,26],[216,39],[301,18],[362,32],[427,14],[490,40]]){
      const y=88-h,w=h>25?5:3;
      rect(c,x,y,w,h,p[4]);rect(c,x+1,y-2,w-2,2,p[4]);
      rect(c,x-6,y+5,3,h*.33,p[4]);rect(c,x-6,y+4+h*.33,7,3,p[4]);
      rect(c,x+w+3,y+9,3,h*.32,p[4]);rect(c,x+w,y+8+h*.32,6,3,p[4]);
      rect(c,x+1,y+1,1,h-2,'#9b7758');
    }
  }
  function city(c,layer,p,phase){
    if(layer===0)ridge(c,[[0,54],[64,40],[116,48],[178,32],[262,45],[354,34],[407,56],[483,37],[560,54]],p[0]);
    if(layer===1||layer===2){
      for(let x=0;x<world;x+=17+layer*3){
        const h=15+Math.floor(23*Math.cos(x*4+layer)**2)+((x+layer)%3===0?10:0);
        const y=layer===1?68-h:82-h,w=layer===1?14:17;
        rect(c,x,y,w,H-y,p[layer]);rect(c,x+4,y-3,w-9,3,p[layer]);
        if(x%5===0)rect(c,x+6,y-9,1,10,p[layer]);
        for(let j=0;j<3;j++)for(let k=0;k<h/5;k++){
          if((j+k+x)%3!==0)rect(c,x+2+j*5,y+3+k*5,2,2,phase===3?'#ffd57c':p[layer-1]);
        }
      }
      if(layer===2){
        const x=122;
        rect(c,x,7,1,19,p[3]);rect(c,x-6,21,13,3,p[3]);rect(c,x-12,24,25,3,p[3]);
        rect(c,x-10,27,21,2,'#ffdba2');rect(c,x-7,29,15,3,p[3]);
        for(let i=0;i<53;i++){
          const span=2+Math.round((i-26)**2/148);
          rect(c,x-span,32+i,2,1,p[3]);rect(c,x+span-1,32+i,2,1,p[3]);
        }
        rect(c,x,32,1,50,p[4]);
      }
    }
    if(layer===3){
      rect(c,0,77,world,12,p[3]);
      for(let i=0;i<50;i++)rect(c,i*12,76+i%3,8,1,p[1]);
    }
    if(layer===4)for(let x=35;x<world;x+=119){
      rect(c,x,48,2,40,p[4]);rect(c,x-4,45,10,2,p[4]);rect(c,x-3,47,8,5,'#ffe6a2');
      rect(c,x-5,52,12,2,p[4]);rect(c,x-2,81,6,6,p[4]);
    }
  }
  const landscape=[cascades,coast,desert,city];
  const depth=[.055,.12,.22,.36,.49,.64];
  function build(theme,phase){
    const layers=depth.map(()=>surface());
    sky(layers[0],phase,theme);
    const p=colors[theme];
    for(let i=0;i<5;i++){
      const c=layers[i+1];
      landscape[theme](c,i,p,phase);
      c.globalCompositeOperation='source-atop';
      c.globalAlpha=light[phase][5];
      rect(c,0,0,world,H,light[phase][4]);
      c.globalAlpha=1;
      c.globalCompositeOperation='source-over';
    }
    const ground=surface(W);
    rect(ground,0,85,W,30,p[4]);rect(ground,0,88,W,14,p[5]);
    rect(ground,0,88,W,3,'#ffdd9e');
    for(let x=0;x<W;x+=9)rect(ground,x,93+x%6,4,1,'#be865e');
    if(phase===3){
      ground.globalAlpha=.32;
      rect(ground,0,85,W,30,'#252348');
      ground.globalAlpha=1;
    }
    return {layers,ground,phase};
  }
  function celestial(c,phase,offset){
    const t=Math.min(2,phase), x=76+94*t-offset*depth[0];
    const y=19+17*(t-1)**2+Math.max(0,phase-2)*36;
    const radius=Math.round(13+7*Math.abs(t-1));
    c.globalAlpha=Math.min(1,3-phase);
    disk(c,x,y,radius,'#fff9d5');
    if(phase>2){
      c.globalAlpha=phase-2;
      const mx=282-offset*depth[0];
      disk(c,mx,22,12,'#fff9d5');disk(c,mx+5,18,11,'#47406b');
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
      const x=28+j*99,lit=j<=completed;
      rect(c,x,66,2,23,'#143430');
      for(let k=0;k<3;k++)rect(c,x+2,66+k*3,14-k*3,3,lit?'#ffde5d':'#fff8dc');
      if(lit)rect(c,x-4,85,10,4,'#ffde5d');
    }
  }
  function route(week){
    const number=Math.round((Date.parse(week)-Date.UTC(2026,11,28))/604800000);
    return (number%themes.length+themes.length)%themes.length;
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
