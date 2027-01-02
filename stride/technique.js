// Video examples supplement the plan; the written guide sets the workout.
const demos = {
  'Treadmill warm-up': ['treadmill','knGgBWtfrvs','IBX Running','Walking on a treadmill'],
  'Seated leg press': ['leg-press','qCR9bN3G1t4','PureGym','Seated leg press with feet on the platform'],
  'Dumbbell carry': ['carry','8OtwXwrJizk','PureGym','Walking with a dumbbell in each hand'],
  'Seated row': ['row','TeFo51Q_Nsc','PureGym','Seated row with the handles pulled back'],
  'BOSU balance': ['balance','mTfXKMutCzk','Dr. Dave Candy','Standing with both feet on the dome and one hand on a rail',35],
  'Chest press': ['chest-press','CIykDiF4sfg','PureGym','Seated chest press with arms extended'],
  'Hip & ankle mobility': ['mobility','uippmmTdoWw','Union Physical Therapy','Knee-to-wall ankle mobility with the back heel down'],
  'Seated leg curl': ['leg-curl','7PE3MlvGAts','Hayden Steele','Seated leg curl with knees bent'],
  'Standing calf raise': ['calf-raise','6W_8C3zge9g','Elite Performance Institute','Standing on the balls of both feet with rail support'],
  'Lat pulldown': ['lat-pulldown','JGeRYIZdojU','PureGym','Pulldown bar in front of the upper chest'],
  'Glute bridge': ['bridge','XLXGydU5DdU','Bupa Health','Glute bridge with hips raised and shoulders on the mat'],
  'Low step-up': ['step-up','Wd7QYLnyd0Y','Dr. Carrie Snaychuk','One foot flat on a low step'],
  'Bird dog': ['bird-dog','ZdAHe9_HeEw','NASM','Opposite arm and leg extended from hands and knees'],
  'Leg extension': ['leg-extension','4ZDm5EbiFI8','PureGym','Seated leg extension with the roller at the front of the shins'],
  'Wall push-up': ['wall-pushup','w8in7tdjsaY','Rehab My Patient','Wall push-up with hands at shoulder height'],
  'Easy run or walk': ['run','65_LMjoYFaI','The Running Channel','Jogging on a shaded outdoor trail']
};

let stop;
export function stopGuideVideo(){
  stop?.();
}

export function addGuideMedia(guide,title){
  const demo=demos[title];
  if(!demo)return;
  const [photo,id,channel,description,start]=demo;
  const player=document.createElement('div');
  player.className='guide-media';
  const play=document.createElement('button');
  play.type='button';
  play.setAttribute('aria-label','Watch demo: '+title);
  const img=document.createElement('img');
  img.src='./images/guides/'+photo+'.webp';
  img.alt=description;
  img.decoding='async';
  const label=document.createElement('span');
  label.textContent='▶  Watch demo';
  play.append(img,label);
  player.append(play);
  const link=document.createElement('a');
  link.href='https://www.youtube.com/watch?v='+id+(start?'&t='+start+'s':'');
  link.target='_blank';
  link.rel='noopener';
  link.textContent='Open in YouTube ↗';
  const source=document.createElement('div');
  source.className='guide-source';
  const by=document.createElement('span');
  by.textContent=channel;
  source.append(by,link);
  guide.prepend(player,source);
  play.onclick=()=>{
    stopGuideVideo();
    const frame=document.createElement('iframe');
    frame.title=title+' demonstration by '+channel;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen=true;
    frame.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0'+(start?'&start='+start:'');
    const close=document.createElement('button');
    close.type='button';
    close.textContent='Close video';
    close.onclick=()=>{
      stopGuideVideo();
      play.focus({preventScroll:true});
    };
    stop=()=>{
      player.replaceChildren(play);
      close.remove();
      stop=undefined;
    };
    player.replaceChildren(frame);
    source.append(close);
    player.scrollIntoView({block:'nearest'});
  };
}
