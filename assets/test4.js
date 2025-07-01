import $ from "jquery";
// Reference: https://github.com/tensorflow/tfjs-models/tree/master/pose-detection/src/blazepose_mediapipe
import * as poseDetection from '@tensorflow-models/pose-detection'
import * as tf from '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl'
import '@mediapipe/pose';

async function main(){
  let poseLandmarker;
  try{
    // throw Error('test')
    await tf.setBackend('webgpu');
    poseLandmarker = await poseDetection.createDetector(poseDetection.SupportedModels.BlazePose, {
      runtime: 'mediapipe',
      solutionPath: 'mediapipeAssets',
      modelType: 'full',//TODO: Switch to lower option in mobile
      enableSmoothing: true,
      enableSegmentation: true,
      smoothSegmentation: true,
      
    });
  }
  catch(e){
    console.warn(e);
    await tf.setBackend('webgl');
    poseLandmarker = await poseDetection.createDetector(poseDetection.SupportedModels.BlazePose, {
      runtime: 'mediapipe',
      solutionPath: 'mediapipeAssets',
      modelType: 'full',//TODO: Switch to lower option in mobile
      enableSmoothing: true,
      enableSegmentation: true,
      smoothSegmentation: true,
    });
  }
  const canvas = document.getElementsByTagName('canvas')[0];
  const ctx = canvas.getContext('2d');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: true});
  const video = document.getElementsByTagName('video')[0];
  video.srcObject = stream;
  video.play();

  const loop = async(animationStep) => {
    const result = await poseLandmarker.estimatePoses(video, {maxPoses: 1, flipHorizontal: false}, animationStep);
    ctx.save();
    ctx.clearRect(0,0,canvas.width, canvas.height);
    if (result[0]){
      const map = await result[0].segmentation.mask.toImageData();
      const data = map.data;
      for (let i = 0; i < data.length; i += 4){
        if (data[i] > 0){
          data[i] = 0;//     R
          data[i+1] = 0;//   G
          data[i+2] = 255;// B
        }
      }
      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, video.videoWidth, video.videoHeight);
      ctx.putImageData(map, 0, 0)
    }
    else{
      ctx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
    }
    ctx.restore();
    if (animationStep < 15000){
      window.requestAnimationFrame(loop);
    }
  };
  setTimeout(() => {
    window.requestAnimationFrame(loop);
  }, 5000);


}

$(main)