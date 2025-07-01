import { Drawable } from "./drawable";
import { ScreenState } from "./screen";
import GroupedComponent from "./groupedComponent";
import { rgb } from "../utils/color";
import { easeOutExpo } from "easing-utils";
import { CircularButton } from "./button";

class ScoreBoard extends Drawable{
  /**
  * Initialiases the Score Board drawable.
  * @param {boolean[]} comboBarData 
  * @param {boolean} [configureCanvas=true] Whether to configure canvas before render
  */
  constructor(score, maxScore, maxCombo, avgReactTime, comboBarData, exitCallback, configureCanvas){
    super(0,0, configureCanvas);
    this.score = score;
    this.maxScore = maxScore;
    this.scorePercentage = score/maxScore;
    this.maxCombo = maxCombo;
    this.avgReactTime = avgReactTime;
    this.comboBarData = comboBarData;
    this.missedWordsCount = comboBarData.filter((val) => !val).length;
    this.exitCallback = exitCallback;
    this.exitButton = new CircularButton(150+310, 30+530, 60, "Exit");
    this.exitButton.onClick = () => {
      this.exitButton.disabled = true;
      this.exitCallback()
    }
    
    this.parsedComboData = new Array();
    let baseCount = 0;
    let currentComboState = comboBarData[0];
    for (let i = 0; i < comboBarData.length; i++){
      if (i+1 == comboBarData.length){
        if (currentComboState == comboBarData[i]){
          baseCount++;
          this.parsedComboData.push(baseCount);
        }
        else{
          this.parsedComboData.push(baseCount);
          this.parsedComboData.push(1);
        }
        break;
      }
      else if (currentComboState == comboBarData[i]){
        baseCount++;
      }
      else{
        this.parsedComboData.push(baseCount);
        baseCount = 1
        currentComboState = !currentComboState;
      }
    }
  }

  /**
   * Update the object's state based on the state of the cursor.
   * @param {Cursor[]} cursors The list of cursor objects to check if the button is colliding with the cursor. 
   * @param {number} animationStep A positive number indicating current animation timeline
   */
  updateHover(cursors, animationStep){
    const timeSinceInit = animationStep - this.initTime;
    if(timeSinceInit > 1000){
      return this.exitButton.updateHover(cursors, animationStep);
    }
    return false;
  }

  generatePraise(lang){
    return 'Good Job!'
  }

  generateGradeAndColour(){
    if (this.scorePercentage >= 0.7){
      return ['A', 'green']
    }
    else if (this.scorePercentage >= 0.6){
      return ['B', rgb(232, 170, 20)]
    }
    else if (this.scorePercentage >= 0.5){
      return ['C', rgb(232, 170, 20)]
    }
    else{
      return ['D', 'red']
    }
  }

  /**
  * Configures the canvas to render the drawable.
  * @param {ScreenState} screenState The current state of the screen
  */
  configure(screenState){
  }

  /**
  * Renders the drawable.
  * @param {ScreenState} screenState The current state of the screen
  */
  render(screenState) {
    super.render(screenState);
    const timeSinceInit = screenState.animationStep - this.initTime;
    const transitionProgress = timeSinceInit <= 1000 ? easeOutExpo(timeSinceInit/1000) : screenState.transitionProgress;
    const scoreBoardComponent = new GroupedComponent(150, 30, 1060, 635, screenState);

    const scoreBoardBounding = scoreBoardComponent.rectResizeV2(60, 35, 1000, 600, transitionProgress);
    
    screenState.canvasCtx.fillStyle = rgb(108, 212, 255);
    screenState.canvasCtx.strokeStyle = rgb(228, 255, 26);
    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.roundRect(...scoreBoardBounding, [60])
    screenState.canvasCtx.fill();
    screenState.canvasCtx.stroke();

    const scoreBoardBoundingCenter = scoreBoardComponent.calculateCenter(...scoreBoardBounding);

    screenState.canvasCtx.strokeStyle = rgb(255, 255, 255);
    screenState.canvasCtx.lineWidth = 10;
    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.moveTo(...scoreBoardComponent.resizeXY_V2(63, 150, ...scoreBoardBoundingCenter, transitionProgress));
    screenState.canvasCtx.lineTo(...scoreBoardComponent.resizeXY_V2(1057, 150, ...scoreBoardBoundingCenter, transitionProgress));
    screenState.canvasCtx.stroke();

    screenState.canvasCtx.lineWidth = 5;
    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.moveTo(...scoreBoardComponent.resizeXY_V2(560, 150, ...scoreBoardBoundingCenter, transitionProgress));
    screenState.canvasCtx.lineTo(...scoreBoardComponent.resizeXY_V2(560, 632, ...scoreBoardBoundingCenter, transitionProgress));
    screenState.canvasCtx.stroke();




    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.moveTo(...scoreBoardComponent.resizeXY_V2(560, 280, ...scoreBoardBoundingCenter, transitionProgress));
    screenState.canvasCtx.lineTo(...scoreBoardComponent.resizeXY_V2(1057, 280, ...scoreBoardBoundingCenter, transitionProgress));
    screenState.canvasCtx.stroke();

    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.moveTo(...scoreBoardComponent.resizeXY_V2(560, 410, ...scoreBoardBoundingCenter, transitionProgress));
    screenState.canvasCtx.lineTo(...scoreBoardComponent.resizeXY_V2(1057, 410, ...scoreBoardBoundingCenter, transitionProgress));
    screenState.canvasCtx.stroke();

    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.moveTo(...scoreBoardComponent.resizeXY_V2(560, 540, ...scoreBoardBoundingCenter, transitionProgress));
    screenState.canvasCtx.lineTo(...scoreBoardComponent.resizeXY_V2(1057, 540, ...scoreBoardBoundingCenter, transitionProgress));
    screenState.canvasCtx.stroke();

    const [grade, gradeColour] = this.generateGradeAndColour()
    screenState.canvasCtx.setLineDash([18, 9]);
    // screenState.canvasCtx.lineDashOffset = 20;
    screenState.canvasCtx.lineDashOffset = -(screenState.animationStep/50 % 27);
    screenState.canvasCtx.fillStyle = gradeColour;
    screenState.canvasCtx.beginPath();
    const [gradeBoxX, gradeBoxY] = scoreBoardComponent.resizeXY_V2(90, 90, ...scoreBoardBoundingCenter, transitionProgress)
    screenState.canvasCtx.arc(gradeBoxX, gradeBoxY, screenState.S(90*transitionProgress), 0, 2*Math.PI);
    screenState.canvasCtx.fill();
    screenState.canvasCtx.stroke();
    screenState.canvasCtx.setLineDash([]);
    screenState.canvasCtx.lineDashOffset = 0;
    screenState.canvasCtx.font = `bold ${screenState.S(30*transitionProgress)}px Yusei Magic`
    const gradeLabelMetrics = screenState.canvasCtx.measureText('Grade')
    const gradeLabelHeight = gradeLabelMetrics.actualBoundingBoxAscent + gradeLabelMetrics.actualBoundingBoxDescent;
    screenState.canvasCtx.font = `bold ${screenState.S(100*transitionProgress)}px Yusei Magic`
    const gradeMetrics = screenState.canvasCtx.measureText(grade)
    const gradeHeight = gradeMetrics.actualBoundingBoxAscent + gradeMetrics.actualBoundingBoxDescent;
    screenState.canvasCtx.fillStyle = rgb(255, 255, 255);
    screenState.canvasCtx.textAlign = 'center';
    screenState.canvasCtx.textBaseline = 'middle';
    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.fillText(grade, gradeBoxX, gradeBoxY-gradeLabelHeight/2);
    screenState.canvasCtx.font = `bold ${screenState.S(30*transitionProgress)}px Yusei Magic`
    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.fillText('Grade', gradeBoxX, gradeBoxY+gradeLabelHeight/2 + gradeHeight/2);
    
    screenState.canvasCtx.font = `bold ${screenState.S(72*transitionProgress)}px Yusei Magic`
    // screenState.canvasCtx.fillStyle = rgb(255, 255, 255);
    screenState.canvasCtx.textAlign = 'center';
    screenState.canvasCtx.textBaseline = 'middle';
    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.fillText(`${this.score}/${this.maxScore} (${Math.round(this.scorePercentage*100)}%)`, ...scoreBoardComponent.resizeXY_V2(560, 92, ...scoreBoardBoundingCenter, transitionProgress));
    


    screenState.canvasCtx.font = `bold ${screenState.S(36*transitionProgress)}px Yusei Magic`
    screenState.canvasCtx.textAlign = 'right';
    screenState.canvasCtx.textBaseline = 'top';
    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.fillText("Highest Combo", ...scoreBoardComponent.resizeXY_V2(1050, 160, ...scoreBoardBoundingCenter, transitionProgress));
    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.fillText("Missed Words", ...scoreBoardComponent.resizeXY_V2(1050, 290, ...scoreBoardBoundingCenter, transitionProgress));
    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.fillText("Avg. Response Time", ...scoreBoardComponent.resizeXY_V2(1050, 420, ...scoreBoardBoundingCenter, transitionProgress));
    screenState.canvasCtx.textAlign = 'center';
    screenState.canvasCtx.textBaseline = 'middle';
    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.fillText(this.generatePraise('en'), ...scoreBoardComponent.resizeXY_V2(800, 585, ...scoreBoardBoundingCenter, transitionProgress));
    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.fillText('Combo Bar', ...scoreBoardComponent.resizeXY_V2(310, 285, ...scoreBoardBoundingCenter, transitionProgress));
    
    screenState.canvasCtx.font = `${screenState.S(60*transitionProgress)}px Yusei Magic`;
    screenState.canvasCtx.textAlign = 'right';
    screenState.canvasCtx.textBaseline = 'middle';
    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.fillText(this.maxCombo, ...scoreBoardComponent.resizeXY_V2(1050, 235, ...scoreBoardBoundingCenter, transitionProgress));
    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.fillText(this.missedWordsCount, ...scoreBoardComponent.resizeXY_V2(1050, 365, ...scoreBoardBoundingCenter, transitionProgress));
    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.fillText(`${(Math.round(this.avgReactTime*10)/10).toString().replace('.', '.\u2005')}ms`, ...scoreBoardComponent.resizeXY_V2(1050, 495, ...scoreBoardBoundingCenter, transitionProgress));


    const comboBarBounding = scoreBoardComponent.rectResizeV2(75, 320, 470, 60, transitionProgress);
    const comboBarStep = comboBarBounding[2]/this.comboBarData.length;
    let drawStates;
    if (this.scorePercentage > 0.5){// draw base green bar, add red segments
      drawStates = false;//Will only draw combo bar data states that are false
    }
    else{
      drawStates = true;
    }
    screenState.canvasCtx.fillStyle = drawStates ? 'red' : 'green';
    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.roundRect(...comboBarBounding, [3]);
    screenState.canvasCtx.fill();

    let currentBarOffsetX = comboBarBounding[0];
    let drawNextBar = (this.comboBarData[0] == drawStates);
    screenState.canvasCtx.font = `${screenState.S(16*transitionProgress)}px Yusei Magic`
    screenState.canvasCtx.textAlign = 'center';
    screenState.canvasCtx.textBaseline = 'middle';
    for (let i = 0; i < this.parsedComboData.length; i++){
      const rectWidth = this.parsedComboData[i]*comboBarStep;
      if (drawNextBar){
        screenState.canvasCtx.fillStyle = drawStates ? 'green' : 'red';
        screenState.canvasCtx.beginPath();
        screenState.canvasCtx.rect(currentBarOffsetX, comboBarBounding[1], rectWidth, comboBarBounding[3]);
        screenState.canvasCtx.fill();
      }
      const textWidth = screenState.canvasCtx.measureText(this.parsedComboData[i].toString()).width;
      if (textWidth < rectWidth){
        screenState.canvasCtx.fillStyle = 'white';
        screenState.canvasCtx.fillText(this.parsedComboData[i].toString(), currentBarOffsetX+rectWidth/2, comboBarBounding[1] + comboBarBounding[3]/2)
      }
      drawNextBar = !drawNextBar;
      currentBarOffsetX += rectWidth;
    }
    screenState.canvasCtx.beginPath();
    screenState.canvasCtx.roundRect(...comboBarBounding, [3]);
    screenState.canvasCtx.stroke();
    
    [this.exitButton.overrideXpos, this.exitButton.overrideYpos] = scoreBoardComponent.resizeXY_V2(310, 530, ...scoreBoardBoundingCenter, transitionProgress)
    this.exitButton.overrideTransitionProgress = transitionProgress;
    this.exitButton.render(screenState);

  }
}

export default ScoreBoard;