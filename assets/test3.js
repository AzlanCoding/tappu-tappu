import $ from "jquery";
import Screen, { ScreenState } from "./js/anim/screen";
import { BasicText } from "./js/anim/text";
import Cursor from "./js/anim/cursor";
import { CircularButton } from "./js/anim/button";
import MainGame from "./js/game/main";


function main(){
  const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('mainCanvas'));
  const canvasCtx = canvas.getContext("2d"); 
  canvasCtx.font = '24px Yusei Magic';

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

  const game = new MainGame(canvasCtx, window.innerWidth, window.innerHeight, (canvas.width - window.innerWidth)/2, (canvas.height - window.innerHeight)/2, 'webcam', 'en');

  game.load().then(() => {
    game.setActiveScreen('intro');
    // game.setActiveScreen('test');
    // game.setActiveScreen('game_temp');
    // const screen = new Screen(
    //   new ScreenState(canvasCtx, 0, 1, window.innerWidth, window.innerHeight, (canvas.width - window.innerWidth)/2, (canvas.height - window.innerHeight)/2),
    //   [
    //     new Text(1420/2, 140, "タップタップ", 'green', true, 96, undefined, 'center'),
    //     new CircularButton(1420/2, 261, 50, "Start", ()=> console.log('start'))
    //   ]
    // )


    const animationLoop = (timestamp) => {
      if (!startTime){
        startTime = timestamp;
      }
      const animationStep = timestamp - startTime;
      canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

      game.renderScreen(animationStep, [cursor_x && cursor_y ? new Cursor(cursor_x, cursor_y, undefined, 25) : new Cursor(0,0,undefined, 0)])

      // screen.render(animationStep, [
      //   cursor_x && cursor_y ? new Cursor(cursor_x, cursor_y, undefined, 25) : new Cursor(0,0,undefined, 0)
      // ])

      if (cursor_x && cursor_y){
        canvasCtx.beginPath();
        canvasCtx.arc(cursor_x, cursor_y, 25, 0,2*Math.PI);
        canvasCtx.fillStyle = "red"
        canvasCtx.fill()
      }
      window.requestAnimationFrame(animationLoop);
    }
    window.requestAnimationFrame(animationLoop);
  });

}


$(() => {
  (new FontFace('Yusei Magic', 'url(\'/assets/fonts/Yusei Magic/YuseiMagic-Regular.ttf\')', { style: 'normal', weight: 400 })).load().then((font) => {
    document.fonts.add(font);
    main();
  })
})