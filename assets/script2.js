import $ from "jquery";
import Cursor from "./js/anim/cursor";
import MainGame from "./js/game/main";


function main(){
  const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('mainCanvas'));
  const canvasCtx = canvas.getContext("2d"); 
  canvasCtx.font = '24px Yusei Magic';

  let startTime;
  let cursorSize = 25;
  let cursor_x;
  let cursor_y;
  let touch_cursors = new Array();
  let fullscreenToggled = false;
  const handleInput = (event) => {
    const canvasLoc = document.getElementById('mainCanvas').getBoundingClientRect();
    // console.log(event.pointerType)
    // console.log(event.pressure)
    if (event.pointerType === 'mouse' || event.pointerType === 'pen'){
      if (event.pressure && event.pressure > 0.1){
        handleInput3(event)
      }
      else{
        cursor_x = (event.clientX - canvasLoc.left)/window.innerWidth*canvas.width;
        cursor_y = (event.clientY - canvasLoc.top)/window.innerHeight*canvas.height;
      }
    }
    else{
      cursor_x = undefined;
      cursor_y = undefined;
    }
    // if (canvasLoc.top <= event.clientY && (canvasLoc.top + canvasLoc.height) >= event.clientY && canvasLoc.left <= event.clientX && (canvasLoc.left + canvasLoc.width) >= event.clientX){
    //   cursor_x = (event.clientX - canvasLoc.left)/window.innerWidth*canvas.width;
    //   cursor_y = (event.clientY - canvasLoc.top)/window.innerHeight*canvas.height;
    // }
    // else{
    //   cursor_x = undefined;
    //   cursor_y = undefined;
    // }
  };
  const handleInput2 = (event) => {
    const canvasLoc = document.getElementById('mainCanvas').getBoundingClientRect();
    // cursor_x = (event.touches[0].clientX - canvasLoc.left)/window.innerWidth*canvas.width;
    // cursor_y = (event.touches[0].clientY - canvasLoc.top)/window.innerHeight*canvas.height;
    cursor_x = undefined;
    cursor_y = undefined;
    for (let i = 0; i < event.touches.length; i++){
      const current_touch_cursor_x = (event.touches[i].clientX - canvasLoc.left)/window.innerWidth*canvas.width;
      const current_touch_cursor_y = (event.touches[i].clientY - canvasLoc.top)/window.innerHeight*canvas.height;
      const existingCursorFound = false;
      for (let j = 0; j < touch_cursors.length; j++){
        if (touch_cursors[j].x == current_touch_cursor_x && touch_cursors[j].y == current_touch_cursor_y){
          existingCursorFound = true;
          touch_cursors[j].creationTimestamp = undefined;
          break;
        }
      }
      if (!existingCursorFound){
        touch_cursors.push(new Cursor(current_touch_cursor_x, current_touch_cursor_y, "touch", cursorSize))
      }
    }
  }

  const handleInput3 = (event) => {
    const canvasLoc = document.getElementById('mainCanvas').getBoundingClientRect();
    // cursor_x = (event.touches[0].clientX - canvasLoc.left)/window.innerWidth*canvas.width;
    // cursor_y = (event.touches[0].clientY - canvasLoc.top)/window.innerHeight*canvas.height;
    const current_click_cursor_x = (event.clientX - canvasLoc.left)/window.innerWidth*canvas.width;
    const current_click_cursor_y = (event.clientY - canvasLoc.top)/window.innerHeight*canvas.height;
    // const existingCursorFound = false;
    for (let j = 0; j < touch_cursors.length; j++){
      if (touch_cursors[j].x == current_click_cursor_x && touch_cursors[j].y == current_click_cursor_y){
        // existingCursorFound = true;
        touch_cursors[j].creationTimestamp = undefined;
        return;
      }
    }
    touch_cursors.push(new Cursor(current_click_cursor_x, current_click_cursor_y, "touch", cursorSize))
  }

  const cancelInput = () => {
    cursor_x = undefined;
    cursor_y = undefined;
  }
  document.addEventListener('pointerenter', handleInput);
  document.addEventListener('pointerover', handleInput);
  document.addEventListener('pointermove', handleInput);
  // document.addEventListener('mousedown', handleInput3);
  
  // document.addEventListener('mouseout', cancelInput);
  // document.addEventListener('mouseleave', cancelInput);
  try{// SAFARI DOES NOT SUPPORT TOUCH EVENTS
    document.addEventListener('touchstart', handleInput2);
    document.addEventListener('touchmove', handleInput2);
    // document.addEventListener('touchend', cancelInput);
    // document.addEventListener('touchcancel', cancelInput);
  }
  catch (e){
    console.warn(e);
  }

  const resizeCanvas = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const aspectRatio = vw/vh;
    // canvas.style.width = vw;
    // canvas.style.height = vh;
    // canvas.width = Math.max(vw, 1280);
    // canvas.height = canvas.width*aspectRatio;
    canvas.height = Math.max(vh, 500);
    canvas.width = canvas.height*aspectRatio;
    // const canvasRect = canvas.getBoundingClientRect();
    // const offsetX = canvasRect.x/window.innerWidth*canvas.width
    // const offsetY = canvasRect.y*aspectRatio
    // const finalWidth = 
    // const finalHeight = 
    return [canvas.width, canvas.height, 0, 0]
  }

  const lang = (new URLSearchParams(window.location.search)).get('lang');
  document.documentElement.setAttribute('lang', ['en', 'jp'].includes(lang) ? lang : 'jp');
  const game = new MainGame(canvasCtx, ...resizeCanvas(), 'touch-cursor', ['en', 'jp'].includes(lang) ? lang : 'jp');
  document.addEventListener("dblclick", () => {
    if (game.currentlyActiveScreen != 'game'){
      if (!fullscreenToggled && document.documentElement.requestFullscreen){
        document.documentElement.requestFullscreen({navigationUI: "hide"}).finally(()=>{
          fullscreenToggled = true
        })
      }
      else if (document.exitFullscreen){
        document.exitFullscreen().then(()=>{
          fullscreenToggled = false
        }).catch(()=> {
          if (document.documentElement.requestFullscreen){
            document.documentElement.requestFullscreen({navigationUI: "hide"}).finally(()=>{
              fullscreenToggled = true
            })
          }
        })
      }
    }
  });


  window.onresize = () => {
    game.updateScreenRes(...resizeCanvas());
  }

  if ("wakeLock" in navigator){
    navigator.wakeLock.request("screen").then(()=>{
      console.log("Wakelock active!")
    }).catch((e) =>{
      console.error(e)
    })
  }
  else{
    console.warn("No wakelock")
  }

  game.load().then(() => {
    $('#loadingIndicator').css('display', 'none');
    $('#startBtn').on('click', () => {
      $('#startBtn').parent().remove();
      game.setActiveScreen('intro');
      document.documentElement.requestFullscreen({navigationUI: "hide"}).finally(()=>{
        fullscreenToggled = true
      });
      document.addEventListener('mousedown', handleInput3);
    }).css('display', 'block');
    // game.setActiveScreen('select_music');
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
      if (game.activeScreens[0]){
        cursorSize = game.activeScreens[0].screenState.S(25);
      }

      // console.log((cursor_x && cursor_y ? new Cursor(cursor_x, cursor_y, 'cursor', 25) : new Cursor(0,0,'cursor', 0)).radius)

      game.renderScreen(animationStep, [...touch_cursors, cursor_x && cursor_y ? new Cursor(cursor_x, cursor_y, 'cursor', cursorSize) : new Cursor(0,0,'cursor', 0)])

      // screen.render(animationStep, [
      //   cursor_x && cursor_y ? new Cursor(cursor_x, cursor_y, undefined, 25) : new Cursor(0,0,undefined, 0)
      // ])

      if (cursor_x && cursor_y){
        canvasCtx.beginPath();
        // canvasCtx.arc(cursor_x, cursor_y, 25, 0,2*Math.PI);
        // canvasCtx.fillStyle = "red"
        canvasCtx.arc(cursor_x, cursor_y, cursorSize, 0,2*Math.PI);
        canvasCtx.lineWidth = 2;
        canvasCtx.strokeStyle = "red"
        canvasCtx.stroke()
      }

      const removableTouchCursorIndexes = new Array();
      for (let i = 0; i < touch_cursors.length; i++){
        const currentCursor = touch_cursors[i]
        if (!currentCursor.creationTimestamp){
          currentCursor.creationTimestamp = timestamp;
          continue;
        }
        const timing = timestamp - currentCursor.creationTimestamp
        if (timing >= 500){
          removableTouchCursorIndexes.push(i);
        }
        else{
          canvasCtx.globalAlpha = 1-(timing/500);
          canvasCtx.beginPath();        
          canvasCtx.arc(currentCursor.x, currentCursor.y, cursorSize, 0, 2*Math.PI);
          canvasCtx.strokeStyle = "red";
          canvasCtx.fillStyle = "red";
          canvasCtx.fill();
          canvasCtx.stroke();
        }
      }
      canvasCtx.globalAlpha = 1;
      for (let i = 0; i < removableTouchCursorIndexes.length; i++){
        touch_cursors.splice(removableTouchCursorIndexes[i] - i, 1)
      }

      window.requestAnimationFrame(animationLoop);
    }
    window.requestAnimationFrame(animationLoop);
  });

}


$(() => {
  (new FontFace('Yusei Magic', 'url(\'./assets/fonts/Yusei Magic/YuseiMagic-Regular.ttf\')', { style: 'normal', weight: 400 })).load().then((font) => {
    document.fonts.add(font);
    main();
  })
})