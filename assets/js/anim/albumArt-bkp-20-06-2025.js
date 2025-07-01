import { ScreenState } from "./screen";
import { Drawable } from "./drawable";
import { SVG } from "./image";
import { rgba } from "../utils/color";
import { easeInCubic, easeInSine, easeOutCubic } from "easing-utils";

export default class AlbumArt extends Drawable{
  currentSongPreviewStart = undefined;
  currentSongPreviewEnd = undefined;
  lastLoopTrigger = undefined;
  // This function will set when there is a new song to change to.
  changeSongCallback = /** @type {undefined | Promise<any>} */(undefined);
  // The above function must modify currentSongPreviewStart, currentSongPreviewEnd and set player position manually.


  /**
  * Initialiases the Static Text drawable.
  * @param {SVG} icon The Icon to diplay before the text.
  * @param {string} title The song title.
  * @param {string} artist The artist.
  * @param {import("textalive-app-api").IPlayer} player The textalive player object
  * @param {boolean} [configureCanvas=true] Whether to configure canvas before render
  */
  constructor(icon, title, artist, player, configureCanvas){
    super(710, 365, configureCanvas);
    this.icon = icon;
    this.title = title;
    this.artist = artist;
    this.player = player;
    this.width = 344;
    this.height = 344;
  }

  stopMusicNow(){
    console.log('stopCalled')
    this.currentSongPreviewEnd = this.player.timer.position// + 1000
  }

  /**
  * Configures the canvas to render the drawable.
  * @param {ScreenState} screenState The current state of the screen
  */
  configure(screenState){

    //Handle Audio Looping
    if (screenState.playerPosition && this.currentSongPreviewStart && this.currentSongPreviewEnd){
      const fadeInPreviewEndsMs = this.currentSongPreviewStart + 1000;
      const fadeOutPreviewEndsMs = this.currentSongPreviewEnd + 750;

      if (this.lastLoopTrigger > screenState.playerPosition){// Song has looped, reset loopTriggerStatus
        this.lastLoopTrigger = undefined;
      }

      if (screenState.playerPosition <= fadeInPreviewEndsMs){
        this.player.volume = easeInCubic(Math.max(1-(fadeInPreviewEndsMs - screenState.playerPosition)/1000, 0))*100;
        console.log(this.player.volume);
      }
      else if (screenState.playerPosition > fadeInPreviewEndsMs && screenState.playerPosition <= this.currentSongPreviewEnd){
        this.player.volume = 100;
      }
      else if (screenState.playerPosition <= fadeOutPreviewEndsMs){
        this.player.volume = easeInCubic((fadeOutPreviewEndsMs - screenState.playerPosition)/750)*100;
        console.log(this.player.volume);
      }
      else if (!this.lastLoopTrigger && screenState.playerPosition > (fadeOutPreviewEndsMs)){
        console.log('loopCall');
        this.lastLoopTrigger = screenState.playerPosition;
        if (this.changeSongCallback){
          this.changeSongCallback()
          this.changeSongCallback = undefined;
          // As mentioned earlier, the above function must modify currentSongPreviewStart, currentSongPreviewEnd and set player position manually.
        }
        else{
          this.player.requestMediaSeek(this.currentSongPreviewStart-500);
        }
      }
      else{
        this.player.volume = 0;
      }
    }

  }

  /**
  * Renders the drawable.
  * @param {ScreenState} screenState The current state of the screen
  */
  render(screenState) {
    super.render(screenState);
    

    const [rectWidth, rectHeight] = [screenState.S(this.width*screenState.transitionProgress), screenState.S(this.height*screenState.transitionProgress)]
    const [rextX, rextY] = [screenState.X(this.x - rectWidth/2), screenState.Y(this.y - rectHeight/2)];
    const iconSize = screenState.S(75);
    const [centreX, centreY] = [screenState.X(this.x), screenState.Y(this.y)];
    screenState.canvasCtx.fillStyle = 'blue';
    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.roundRect(rextX, rextY, rectWidth, rectHeight, [25]);
    screenState.canvasCtx.fill();
    screenState.canvasCtx.stroke();

    screenState.canvasCtx.font = "45px Yusei Magic";
    screenState.canvasCtx.textAlign = 'center';
    screenState.canvasCtx.textBaseline = 'middle';
    const txtBounding = screenState.canvasCtx.measureText(this.title);
    const txtHeight = txtBounding.actualBoundingBoxAscent + txtBounding.actualBoundingBoxDescent;
    this.icon.render(screenState.canvasCtx, centreX, centreY - txtHeight - iconSize/2, iconSize, iconSize, rgba(255,255, 255, screenState.transitionProgress));
    // screenState.canvasCtx.beginPath();
    const timeSinceInit = screenState.animationStep - this.initTime;
    screenState.canvasCtx.fillStyle = rgba(255,255, 255, timeSinceInit <= 750 ? screenState.transitionProgress : 1);
    //750 is Screen Transition Time. We don't want outro animation.
    screenState.canvasCtx.fillText(this.title, centreX, centreY);
    screenState.canvasCtx.font = "28px Yusei Magic";
    screenState.canvasCtx.fillStyle = rgba(255,255, 255, screenState.transitionProgress);
    screenState.canvasCtx.fillText(this.artist, centreX, centreY + txtHeight + 10);
    // screenState.canvasCtx.fill();
    // screenState.canvasCtx
  }
}