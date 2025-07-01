import { Drawable } from "../anim/drawable";
import Screen, { ScreenState } from "../anim/screen";
import { Text } from "../anim/text";
import { CircularButton, IconButton } from "../anim/button";
import { SVG } from "../anim/image";
import AlbumArt from "../anim/albumArt";
import { Player } from "textalive-app-api";
import { RandomNumber, sleep } from "../utils/common";
import { Word } from "../anim/word";
import { PointsCounter } from "../anim/pointCounter";
// import { rgba } from "../utils/color";


// TODO:
// TDY: Link audio fade in, fade out & chorusLoop to Album Object
// Create press and hold option for Word Object
// Add AlbumObject Animations
// Modify random function to prevent big fluctuations
// Music Loading Sign at Select Menu
// Select Menu Background
// Mid/End Game stats
// Instructional image
// Put button hover progress on cursor. 
// COLOR SCHEME + Blur effect around lines to help with neon effect
// Disable button after press
// Body Image Segmentation
// Fix Camera problem
// TDY: Combo Count

// COMPLETED:
// Game Start transition (after music select)
class MainGame{
  activeScreens = /** @type {Screen[]} */ (new Array());
  songData = new Array();


  constructor(canvasCtx, width, height, offsetX, offsetY){
    this.canvasCtx = canvasCtx;
    this.width = width;
    this.height = height;
    this.offsetX = offsetX;
    this.offsetY = offsetY;
    this.player = new Player({ app: {token: "TcA8uaS3v2TKzWRW"}});
    // this.setActiveScreen('intro');
  }
  
  async load(){
    const promises = [new Promise(async(resolve, reject) => {
      try{
        this.songData = await (await fetch('./assets/data/songs.json')).json();
        while(this.player.isLoading){
          console.log("Waiting for player...")
          await sleep(500);
        }
        // console.log("Player Ready! Caching all track data...");
        // try{
        //   for (let i = 0; i < this.songData.length; i++){
        //     await this.player.createFromSongUrl(...this.songData[i].textAliveData);
        //   }
        // }
        // catch(e){
        //   console.error(e);
        //   console.warn("Failed to cache all track data, waiting 2 seconds and continuing...");
        //   await sleep(2000);
        // }
        // this.player.addListener('onPause', (event) => event.preventDefault());
        console.dir(this.player);
        console.log("Player loaded successfully!")
        resolve()
      }
      catch(e){
        reject(e);
      }
    })];
    console.dir(promises);
    for (let key in this.icons){
      promises.push(this.icons[key].load())
    }
    await Promise.all(promises); 
    console.dir(this.songData);
  }

  updateScreenRes(width, height, offsetX, offsetY){
    this.width = width;
    this.height = height;
    this.offsetX = offsetX;
    this.offsetY = offsetY;
    for (let i = 0; i < this.activeScreens.length; i++){
      this.activeScreens[i].screenState.width = width;
      this.activeScreens[i].screenState.height = height;
      this.activeScreens[i].screenState.offsetX = offsetX;
      this.activeScreens[i].screenState.offsetY = offsetY;
    }
  }

  setActiveScreen(screenName, screenArgs){
    this.activeScreens[0]?.startOutroTransition();
    const newScreen = new Screen(new ScreenState(this.canvasCtx, 0, 0, this.width, this.height, this.offsetX, this.offsetY, this.player ? this.player.timer.position : undefined), screenArgs ? this.screens[screenName](...screenArgs) : this.screens[screenName]())
    newScreen.startIntroTransition();
    this.activeScreens.unshift(newScreen)
  }

  icons = /** @type { {[id: string] : () => SVG[]} } */ ({
    'play': new SVG('./assets/icons/play_arrow_24dp_E3E3E3_FILL1_wght400_GRAD0_opsz24.svg'),
    'prev': new SVG('./assets/icons/skip_previous_24dp_E3E3E3_FILL1_wght400_GRAD0_opsz24.svg'),
    'next': new SVG('./assets/icons/skip_next_24dp_E3E3E3_FILL1_wght400_GRAD0_opsz24.svg'),
    'note': new SVG('./assets/icons/music_note_24dp_E3E3E3_FILL1_wght400_GRAD0_opsz24.svg')
  });

  screens = /** @type { {[id: string] : () => Drawable[]} } */({
    'intro': () => [
      new Text(1420/2, 140, "タップタップ", 'green', 'yellow', true, 96, undefined, 'center'),
      new CircularButton(1420/2, 261, 50, "Start", ()=> {
        console.log('start');
        this.setActiveScreen('select_music');
      })
      // new IconButton(1420/2, 261, 50, this.icons['play'], "Start", ()=> {
      //   console.log('start');
      //   this.setActiveScreen('select_music');
      // })
    ],
    'select_music': () => {
      let songIndex = 0;
      let loadingMusic = false;
      let chorusLoopTimeout;
      let currentSongData;
      const loopChorus = (startTime, chorusEndsInMs) => {
        //TODO: take in duration instead of `chorusEndsInMs`, then check for timing before calling.
        if (chorusLoopTimeout){
          clearTimeout(chorusLoopTimeout);
        }
        chorusLoopTimeout = setTimeout(() => {
          (async() => {
          for (let i = 10; i >= 0; i--){
            this.player.volume = 10*i;
            await sleep(100)
            if (loadingMusic){
              return;
            }
          }
          this.player.requestMediaSeek(startTime);
          loopChorus(startTime, chorusEndsInMs);
          for (let i = 0; i <= 10; i++){
            this.player.volume = 10*i;
            await sleep(100);
            if (loadingMusic){
              clearTimeout(chorusLoopTimeout);
              return;
            }
          }
          })();
        }, chorusEndsInMs);
      }
      const findLongestSegment = (segments) => {
        let longestStart = 0;
        let longestDuration = 0;
        let currentChunkStart;
        let currentChunkEnd;
        for (let i = 0; i < segments.length; i++){
          if (!currentChunkStart || segments[i].startTime != currentChunkEnd){
            currentChunkStart = segments[i].startTime;
            currentChunkEnd = segments[i].endTime;
          }
          else if (currentChunkEnd == segments[i].startTime){
            currentChunkEnd = segments[i].endTime;
          }
          if ((currentChunkEnd - currentChunkStart) > longestDuration){

            longestDuration = currentChunkEnd - currentChunkStart;
            longestStart = currentChunkStart;
            
          }
        }
        return [longestStart, longestDuration];
      } 
      const albumArtElm = new AlbumArt(this.icons['note'], this.songData[0].title, this.songData[0].artist, this.player);
      const updateAlbum = async () => {
        currentSongData = undefined;
        loadingMusic = true;
        if (this.player.isPlaying){
          (async () => {
            for (let i = 10; i >= 0; i--){
              this.player.volume = 10*i;
              await sleep(100)
              if (!loadingMusic){
                return;
              }
            }
            this.player.requestStop();
          })()
        }
        albumArtElm.title = this.songData[songIndex].title;
        albumArtElm.artist = this.songData[songIndex].artist;
        currentSongData = await this.player.createFromSongUrl(...this.songData[songIndex].textAliveData);
        // console.dir(data); 
        // console.log(data.firstPhrase.text);
        // console.dir(this.player.getChoruses().sort((a,b) => b.duration - a.duration));
        loadingMusic = false;
        // const firstChorus = this.player.getChoruses().sort((a,b) => b.duration - a.duration)[0];
        // const endsIn = firstChorus.duration > 15000 ? firstChorus.duration : firstChorus.duration + firstChorus.next.duration;
        const [previewStartTime, previewDuration] = findLongestSegment(this.player.getChoruses());
        console.dir({previewStartTime, previewDuration});
        this.player.requestMediaSeek(previewStartTime);
        loopChorus(previewStartTime, previewDuration);
        (async () => {
          this.player.requestPlay();
          for (let i = 0; i <= 10; i++){
            this.player.volume = 10*i;
            await sleep(100);
            if (loadingMusic){
              return;
            }
          }
        })()
      }
      updateAlbum();
      return [
        new CircularButton(1420/8, 75, 50, "back", ()=> {
          console.log('back');
          (async () => {
            for (let i = 10; i >= 0; i--){
              this.player.volume = 10*i;
              await sleep(100);
            }
            this.player.requestStop();
          })();
          this.setActiveScreen('intro');
        }),
        albumArtElm,
        new IconButton(1420/2, 625, 50, this.icons['play'], "Play", ()=> {
          console.log('music_select');
          if (chorusLoopTimeout){
            clearTimeout(chorusLoopTimeout);
          }
          (async () => {
            for (let i = 10; i >= 0; i--){
              this.player.volume = 10*i;
              await sleep(100);
            }
            this.player.requestStop();
            this.player.volume = 100;
            this.player.requestMediaSeek(0);
          })();
          if (!currentSongData){
            this.player.createFromSongUrl(...this.songData[songIndex].textAliveData).then((data) => this.setActiveScreen('game', [data, this.songData[songIndex]]));
          }
          else{
            this.setActiveScreen('game', [currentSongData, this.songData[songIndex]]);
          }
        }),
        new IconButton(1420/2 - 200, 625, 30, this.icons['prev'], "Previous", ()=> {
          console.log('music_prev');
          songIndex = songIndex > 0 ? songIndex-1 : this.songData.length-1;
          updateAlbum();
        }),
        new IconButton(1420/2 + 200, 625, 30, this.icons['next'], "Next", ()=> {
          console.log('music_next');
          songIndex = songIndex+1 < this.songData.length ? songIndex+1 : 0; 
          updateAlbum();
        })
      ]},
    'game_temp': () => {
      const pointCounter = new PointsCounter('TEST',undefined, 0);
      setTimeout(() => {pointCounter.duration = 60000}, 3000)
    return [
      pointCounter
    ]},
    /**
     * 
     * @param {import("textalive-app-api").IVideo} selectedTrackData 
     */
    'game': (selectedTrackData, songData) => {
      const pointCounter = new PointsCounter(songData.title, undefined, 0);
      let score = 0;
      let maxScore = 0;
      console.dir(selectedTrackData);
      /**
       * 
       * @param {import("textalive-app-api").IPhrase} phraseData 
       */
      const punctuations = ["！", "？", "、", "," , "！)", "！）", "？)", "？）", "!", "…"];
      const removablePunctuations = ["（", "(", ")", "）", "\"", "「", "」", "“", "”"];
      const renderPhrase = (phraseData) => {
        const currentTime = this.player.timer.position;
        const newPhraseChildren = new Array();
        for (let i=0;i < phraseData.children.length; i++){
          if(phraseData.children[i+2] && (phraseData.children[i+1].text === "'" || phraseData.children[i+1].text === "’")){
            newPhraseChildren.push({
              text: phraseData.children[i].text + phraseData.children[i+1].text + phraseData.children[i+2].text,
              startTime: phraseData.children[i].startTime,
              duration: phraseData.children[i+2].endTime - phraseData.children[i].startTime
            })
            i+=2;
          }
          else if (phraseData.children[i+1] && punctuations.includes(phraseData.children[i+1].text[0])){
            newPhraseChildren.push({
              text: phraseData.children[i].text + phraseData.children[i+1].text[0],
              startTime: phraseData.children[i].startTime,
              duration: phraseData.children[i+1].endTime - phraseData.children[i].startTime
            })
            i++;
          }
          else if (!removablePunctuations.includes(phraseData.children[i].text)){
            if (phraseData.children[i+1] && removablePunctuations.includes(phraseData.children[i+1].text)){
              newPhraseChildren.push({
                text: phraseData.children[i].text,
                startTime: phraseData.children[i].startTime,
                duration: phraseData.children[i+1].endTime - phraseData.children[i].startTime
              })
              i++;
            }
            else{
              newPhraseChildren.push({
                text: phraseData.children[i].text,
                startTime: phraseData.children[i].startTime,
                duration: phraseData.children[i].duration
              })
            }
          }
        }
        const splitLength = 1420/(newPhraseChildren.length + 1);
        maxScore += newPhraseChildren.length * 100;
        for(let i=0; i < newPhraseChildren.length; i++){
          // TODO: Merge or remove all the puntuations. 
          this.activeScreens[0].push(new Word(newPhraseChildren[i].text, splitLength*(i+1), RandomNumber(80, 650), newPhraseChildren[i].startTime, newPhraseChildren[i].duration, currentTime, ()=>{
            console.log(`Pressed: ${newPhraseChildren[i].text}`);
            score += 100;
            pointCounter.score = score;
          }))
          // setTimeout(()=> {
          //   console.log(phraseData.children[i].text)
          // }, phraseData.children[i].startTime - currentTime)
        }
        if (phraseData.next){
          const nextTime = phraseData.endTime - currentTime - 750;
          if (nextTime <= 0){
            renderPhrase(phraseData.next)
          }
          else{
            setTimeout(() => renderPhrase(phraseData.next), nextTime)
          }
        }
        else{
          setTimeout(() => {
            console.log(`Score: ${score}/${maxScore} (${score/maxScore*100}%)`);
            this.activeScreens[0].push(
              new Text(1420/2, 730/2, `Score: ${score}/${maxScore} (${Math.floor(score/maxScore*100)}%)`, 'rgb(234, 12, 96)', undefined, true, 48, undefined, 'center', 'middle')
            )
            this.activeScreens[0].push(
              new CircularButton(1420/2, 730/2 + 100, 50, "Exit", () => {
                this.setActiveScreen('select_music');
              })
            )
          }, phraseData.endTime - currentTime)
        }
      }
      setTimeout(()=> {
        this.player.requestPlay();
        pointCounter.duration = selectedTrackData.duration
        renderPhrase(selectedTrackData.firstPhrase)
      }, 4000);
      return [pointCounter];
    }
  })


  /**
   * Renders the Game onto the canvas
   * @param {number} animationStep 
   * @param {Cursor[]} cursors A list of cursor objects
   */
  renderScreen(animationStep, cursors){
    const removableScreensIndexes = new Array();
    for (let i = this.activeScreens.length-1; i >= 0; i--){// iterate backwards so that new screen displays above old screen. 
      if (i != 0 && this.activeScreens[i].screenState.transitionProgress <= 0 && this.activeScreens[i].transitionState == 'idle'){
        removableScreensIndexes.push(i)
      }
      else{
        this.activeScreens[i].render(animationStep, cursors, this.player ? this.player.timer.position : undefined);
      }
    }

    for (let i = 0; i < removableScreensIndexes.length; i++){
      this.activeScreens.splice(removableScreensIndexes[i] - i);
    }
  }

}

export default MainGame;