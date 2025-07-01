import $ from "jquery";
import Screen, {ScreenState} from "./js/anim/screen";
import { BasicText, AnimatedText } from "./js/anim/text";
import Cursor from "./js/anim/cursor";
import { CircularButton } from "./js/anim/button";
// import { Player } from "textalive-app-api";


// const animateWord = function (now, unit) {
//   if (unit.contains(now)) {
//     console.dir(unit);
//     document.querySelector("#text").textContent = unit.text;
//   }
// };

// const player = new Player({ app: { token: "TcA8uaS3v2TKzWRW" } });
// player.addListener({
//   onVideoReady: (v) => {
//     let w = player.video.firstWord;
//     while (w) {
//       w.animate = animateWord;
//       w = w.next;
//     }
//   },
//   onAppReady: () => {
//     // ストリートライト / 加賀(ネギシャワーP)
//     player.createFromSongUrl("https://piapro.jp/t/ULcJ/20250205120202", {
//       video: {
//         // 音楽地図訂正履歴
//         beatId: 4694275,
//         chordId: 2830730,
//         repetitiveSegmentId: 2946478,

//         // 歌詞URL: https://piapro.jp/t/DPXV
//         // 歌詞タイミング訂正履歴: https://textalive.jp/lyrics/piapro.jp%2Ft%2FULcJ%2F20250205120202
//         lyricId: 67810,
//         lyricDiffId: 20654
//       },
//     }).then(() => {
//       console.log('ready!')
//       document.getElementById('btn').addEventListener('click', () => {
//         if (player.isPlaying){
//           player.requestPause();
//         }
//         else{
//           player.requestPlay();
//         }
//       })
//     })
//   }
// });


// let animateText = true;

let screenIntroDone = false;

function main(){
  const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('mainCanvas'));
  const canvasCtx = canvas.getContext("2d"); 
  canvasCtx.font = '24px Yusei Magic';

  // let offset = 0;
  let startTime;
  let cursor_x;
  let cursor_y;
  document.addEventListener('mousemove', function(event) {
    const canvasLoc = document.getElementById('mainCanvas').getBoundingClientRect();
    if (canvasLoc.top <= event.clientY && (canvasLoc.top + canvasLoc.height) >= event.clientY && canvasLoc.left <= event.clientX && (canvasLoc.left + canvasLoc.width) >= event.clientX){
      cursor_x = event.clientX - canvasLoc.left;
      cursor_y = event.clientY - canvasLoc.top;
    }
    else{
      cursor_x = undefined;
      cursor_y = undefined;
    }
  });
  const screen = new Screen(
    new ScreenState(canvasCtx, 0, 0, canvas.width, canvas.height), 
    [
      new AnimatedText(20, 150, "みなさん、こんにちは！", 'ltr', 48),
      new AnimatedText(20, 250, "みなさん、こんにちは！", 'rtl', 48),
      new BasicText(20, 350, "Hello!"),
      new CircularButton(300,100,50,"GO",(self)=> {console.log('hi'), self.destroy()}),
      // new RectButton(50, 20, 400, 200, "TEST BTN", ()=>{console.log('hi')})
    ]
  )

  document.getElementById('btn').addEventListener('click', ()=> {
    if (screenIntroDone){
      screen.startOutroTransition();
    }
    else{
      screen.startIntroTransition();
    }
    screenIntroDone = !screenIntroDone;
  })
  // const screen = Screen(
  //   canvasCtx, [
  //     AnimatedText(20, 150, "みなさん、こんにちは！", 'ltr', 48),
  //     AnimatedText(20, 250, "みなさん、こんにちは！", 'rtl', 48),
  //     Text(20, 350, "Hello!")
  //   ]
  // )
  const lineMarch = (timestamp) => {
    if (!startTime){
      startTime = timestamp;
    }
    const animationStep = timestamp - startTime;
    canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

    canvasCtx.strokeStyle = 'pink'
    canvasCtx.setLineDash([8, 4]);
    canvasCtx.lineWidth = 6;
    canvasCtx.lineDashOffset = -(animationStep/50 % 12);
    canvasCtx.beginPath();
    canvasCtx.roundRect(0, 0, canvas.width, canvas.height, [40]);
    canvasCtx.stroke();
    canvasCtx.setLineDash([]);
    canvasCtx.lineWidth = 4;
    canvasCtx.lineDashOffset = 0;
    canvasCtx.strokeStyle = 'cyan'
    
    canvasCtx.fillStyle = "rgb(200 0 0)";
    canvasCtx.fillRect(10, 10, 50, 50);
    canvasCtx.fillStyle = "rgb(0 0 200/50%)";
    canvasCtx.fillRect(30, 30, 50, 50);

    screen.render(animationStep, [new Cursor(cursor_x, cursor_y, undefined, 25)]);


    if (cursor_x && cursor_y){
      canvasCtx.beginPath();
      canvasCtx.arc(cursor_x, cursor_y, 25, 0,2*Math.PI);
      canvasCtx.fillStyle = "red"
      canvasCtx.fill()
    }

    
    // canvasCtx.textBaseline = 'middle';
    // canvasCtx.textAlign = 'left';
    // const text = "みなさん、こんにちは！".split("");
    // for (let i=text.length-1; i >= 0; i--){// Iterate, backwards, allow end of text to not overlap first character
    //   const fontSize = animateText ? Math.abs(Math.sin((animationStep - i*50)/500))*48 : 48
    //   canvasCtx.font = `${fontSize}px Yusei Magic`;
    //   canvasCtx.strokeText(text[i], 20 + (i * fontSize), 150); 
    //   canvasCtx.fillText(text[i], 20 + (i * fontSize), 150); 
    // }

    // canvasCtx.textAlign = 'right';
    // const text2 = "みなさん、こんにちは！".split("");
    // const targetFontSize = 48;
    // const textLength = text2.length -1;
    // for (let i=0; i < text2.length; i++){
    //   const fontSize = animateText ? Math.abs(Math.sin((animationStep + i*50)/500))*targetFontSize : targetFontSize
    //   canvasCtx.font = `${fontSize}px Yusei Magic`;
    //   canvasCtx.strokeText(text2[i], 50 + (i * targetFontSize) + (textLength * (targetFontSize- fontSize) * (1- i/text.length)), 250); 
    //   canvasCtx.fillText(text2[i], 50 + (i * targetFontSize) + (textLength * (targetFontSize - fontSize) * (1- i/text.length)), 250); 
    // }

    // canvasCtx.font = '48px Yusei Magic'
    // canvasCtx.textBaseline = 'alphabetic'
    // canvasCtx.textAlign = 'left';
    // canvasCtx.fillText("Hello", 20, 350); 


    window.requestAnimationFrame(lineMarch);
  }
  window.requestAnimationFrame(lineMarch);
}



$(() => {
  // document.fonts.add(
  //   await (new FontFace("Yusei Magic", '/assets/Yusei Magic/YuseiMagic-Regular.ttf')).load()
  // )
  (new FontFace('Yusei Magic', 'url(\'/assets/fonts/Yusei Magic/YuseiMagic-Regular.ttf\')', { style: 'normal', weight: 400 })).load().then((font) => {
    document.fonts.add(font);
    main();
  })
})