import { Drawable, AnimatedDrawable } from "./drawable";

export class Text extends Drawable{
  /**
  * Initialiases the Static Text drawable.
  * @param {number} x A positive number indicating x coordinate on screen
  * @param {number} y A positive number indicating y coordinate on screen
  * @param {string} text The text to render
  * @param {boolean} [configureCanvas=true] Whether to configure canvas before render
  * @param {string} [font='48px Yusei Magic'] The text font
  * @param {CanvasTextAlign} [textAlign='left'] The text alignment
  * @param {CanvasTextBaseline} [textBaseline='alphabetic'] The text baseline
  */
  constructor(x, y, text, configureCanvas, font, textAlign, textBaseline){
    super(x, y, configureCanvas);
    this.text = text;
    this.font = font || '48px Yusei Magic';
    this.textAlign = textAlign || 'left';
    this.textBaseline = textBaseline || 'alphabetic';
  }

  /**
  * Configures the canvas to render the drawable.
  * @param {CanvasRenderingContext2D} canvasCtx The HTML canvas 2D rendering context
  * @param {number} animationStep A positive number indicating current animation timeline
  */
  configure(canvasCtx, animationStep){
    canvasCtx.font = this.font;
    canvasCtx.textAlign = this.textAlign;
    canvasCtx.CanvasTextBaseline = this.textBaseline;
  }

  /**
  * Renders the Text.
  * @param {CanvasRenderingContext2D} canvasCtx The HTML canvas 2D rendering context
  * @param {number} animationStep A positive number indicating current animation timeline
  */
  render(canvasCtx, animationStep) {
    super.render(canvasCtx, animationStep);
    canvasCtx.fillText(this.text, this.x, this.y); 
  }
}

export class AnimatedText extends Drawable{
  /**
  * Initialiases the Animated Text drawable.
  * @param {number} x A positive number indicating x coordinate on screen.
  * @param {number} y A positive number indicating y coordinate on screen.
  * @param {string} text The text to render.
  * @param {"ltr" | "rtl"} animationDirection The direction in which the text should be animated.
  * @param {number} [targetFontSize] The target font size to animate to.
  * @param {boolean} [destroyOnFinish=true] Destroy self when animation finishes.
  * @param {boolean} [configureCanvas=true] Whether to configure canvas before render
  * @param {string} [font='Yusei Magic'] The text font
  */
  constructor(x, y, text, animationDirection, targetFontSize, configureCanvas, font){
    super(x, y, configureCanvas);
    this.text = text;
    this.animationDirection = animationDirection;
    this.targetFontSize = targetFontSize;
    this.font = font || 'Yusei Magic';
    // this.animationProgress = 0;
  }

  /**
   * @param {string} value
   */
  set text(value){
    this.textParsed = value.split("");
  }

  get text(){
    return this.textParsed.join("");
  }

  /**
  * Configures the canvas to render the drawable.
  * @param {CanvasRenderingContext2D} canvasCtx The HTML canvas 2D rendering context
  * @param {number} animationStep A positive number indicating current animation timeline
  */
  configure(canvasCtx, animationStep){
    canvasCtx.textBaseline = 'middle';
    canvasCtx.textAlign = this.animationDirection == 'ltr' ? 'left' : 'right';
  }

  /**
  * Renders the Text.
  * @param {CanvasRenderingContext2D} canvasCtx The HTML canvas 2D rendering context
  * @param {number} animationStep A positive number indicating current animation timeline
  */
  render(canvasCtx, animationStep) {
    super.render(canvasCtx, animationStep);
    if (this.animationDirection == 'ltr'){
      for (let i=this.textParsed.length-1; i >= 0; i--){// Iterate, backwards, allow end of text to not overlap first character
        const fontSize = Math.abs(Math.sin((animationStep - i*50)/500))*this.targetFontSize;
        canvasCtx.font = `${fontSize}px ${this.font}`;
        const xPos = this.x + (i * fontSize);
        canvasCtx.strokeText(this.textParsed[i], xPos, this.y);
        canvasCtx.fillText(this.textParsed[i], xPos, this.y);
      }
    }
    else{
      const lastCharOffsetXPos = this.textParsed.length*this.targetFontSize; 
      for (let i=0; i < this.textParsed.length; i++){
        const fontSize = Math.abs(Math.sin((animationStep + i*50)/500))*this.targetFontSize;
        canvasCtx.font = `${fontSize}px ${this.font}`;
        const xPos = this.x + lastCharOffsetXPos - ((this.textParsed.length - 1 - i)*fontSize)
        canvasCtx.strokeText(this.textParsed[i], xPos, this.y);
        canvasCtx.fillText(this.textParsed[i], xPos, this.y);
      }
    }
  }
}