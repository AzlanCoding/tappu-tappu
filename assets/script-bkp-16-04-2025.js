import $ from "jquery";
//import { PoseLandmarker, FilesetResolver, DrawingUtils } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest";
import { PoseLandmarker, FilesetResolver, DrawingUtils } from "./js/vision_bundle.js";


/*TEMP*/
const legendColors = [
  [255, 197, 0, 255], // Vivid Yellow
  [128, 62, 117, 255], // Strong Purple
  [255, 104, 0, 255], // Vivid Orange
  [166, 189, 215, 255], // Very Light Blue
  [193, 0, 32, 255], // Vivid Red
  [206, 162, 98, 255], // Grayish Yellow
  [129, 112, 102, 255], // Medium Gray
  [0, 125, 52, 255], // Vivid Green
  [246, 118, 142, 255], // Strong Purplish Pink
  [0, 83, 138, 255], // Strong Blue
  [255, 112, 92, 255], // Strong Yellowish Pink
  [83, 55, 112, 255], // Strong Violet
  [255, 142, 0, 255], // Vivid Orange Yellow
  [179, 40, 81, 255], // Strong Purplish Red
  [244, 200, 0, 255], // Vivid Greenish Yellow
  [127, 24, 13, 255], // Strong Reddish Brown
  [147, 170, 0, 255], // Vivid Yellowish Green
  [89, 51, 21, 255], // Deep Yellowish Brown
  [241, 58, 19, 255], // Vivid Reddish Orange
  [35, 44, 22, 255], // Dark Olive Green
  [0, 161, 194, 255] // Vivid Blue
];
/*ENF OF TEMP*/

//Global Vars & Functions
const average = array => array.reduce((a, b) => a + b) / array.length; // Source: https://stackoverflow.com/a/41452260/18573662
let mirror = true;
let activePageEventLoop = null;
let activeCamStream = null;
let selectedWebcam = null;
let predictionActive = false;
let mediapipeInitialised = false;
function notifi(status, title, text){
  let notifi = $("<article>", {class: "notifi message "+status});
  let header = $("<div>", {class: "message-header"});
  header.text(title);
  header.append($("<button>", {class: "delete", onclick: "closeNotifi(this)"}));
  let body = $("<div>", {class: "message-body"});
  body.html(text);
  notifi.append(header,body);
  $('#notifications').append(notifi);
}
function closeNotifi(elm){
  $(elm).parent().parent().animate({opacity: 0, height: 0, margin: 0, padding: 0}, 1000, () => {
    $(elm).parent().parent().remove();
  });
}
function closeModalAuto(modalId){
  $(modalId+" .modal-background").animate({opacity: 0}, 1000)
  $(modalId+" .modal-card").animate({right: "100%"}, 1000 ,() => {
    $(modalId).removeClass('is-active');
    $(modalId+" .modal-background").css("opacity","1")
    $(modalId+" .modal-card").css("right", "0%")
  });
}
function closeModal(elm, stopLoad, stopStream){
  let modal = elm.parentElement.parentElement.parentElement
  $(modal).addClass("is-closing");
  $(modal).find(".modal-background").animate({opacity: 0}, 1000,() => {
    $(modal).removeClass('is-active');
    $(modal).removeClass("is-closing");
    $(modal).find(".modal-background").css("opacity","1")
  });
  if (stopLoad){
    $("#startBtn").removeClass('is-loading');
  }
  if (stopStream){
    stopCamStream()
  }
}
function stopCamStream(){
  if (activeCamStream){
    activeCamStream.getTracks().forEach(function(track) {
      track.stop();
    });
  }
}


//MediaPose Utilities
let vision, poseLandmarker;
async function initUtils(){
  vision = await FilesetResolver.forVisionTasks("./assets/mediapipe/wasm");
  canvasElement = document.getElementById("canvas");
  canvasCtx = canvasElement.getContext("2d");
  //poseLandmarker = await PoseLandmarker.createFromOptions(vision, {baseOptions: {modelAssetPath: "./assets/mediapipe/models/pose_landmarker_lite.task"}, runningMode: "VIDEO", outputSegmentationMasks: true});
  poseLandmarker = await PoseLandmarker.createFromOptions(vision, {baseOptions: {modelAssetPath: "./assets/mediapipe/models/pose_landmarker_lite.task"}, runningMode: "VIDEO"});
  //poseLandmarker.setOptions({canvas: canvasCtx});
  mediapipeInitialised = true;
  console.info("MEDIAPIPE UTILS READY")
}



//Page 1
function getDevices(){
  return navigator.mediaDevices.enumerateDevices().then((devices) => {
    $('select#videoSource').empty();
    let deviceCount = 0;
    for(var i = 0; i < devices.length; i ++){
      let device = devices[i];
      if (device.kind === 'videoinput') {
        deviceCount++;
        let opt = $("<option>", {value: device.deviceId, text: device.label || 'Camera ' + deviceCount});
        $('select#videoSource').append(opt);
      }
    };
    if (deviceCount >= 1){
      return webcamStart();
    }
  });
}
function webcamStart(){
  let useWebcam = $('select#videoSource').val();
  $("#webcamConfirmBtn").addClass("is-loading");
  stopCamStream()
  return navigator.mediaDevices.getUserMedia({audio: false, video: {deviceId: useWebcam}}).then((stream) => {
    const videoTracks = stream.getVideoTracks();
    selectedWebcam = videoTracks[0].getSettings().deviceId;
    if (useWebcam != selectedWebcam){
      $('select#videoSource').val(selectedWebcam)
      notifi("is-danger","Error","The selected webcam is not compatible and cannot be used.")
    }
    //console.log("Got stream with constraints:", constraints);
    console.log(`Using video device: ${videoTracks[0].label}`);
    activeCamStream = stream;
    stream.onremovetrack = () => {
      console.log("Stream ended");
    };
    document.getElementById('webcamIn').srcObject = stream;
    document.getElementById('webcamIn').play();
    $("#webcamConfirmBtn").attr("disabled", false);
  }).catch((error) => {
    $("#webcamConfirmBtn").attr("disabled", true);
    if (error.name === "NotAllowedError") {
      //Should not happen
      alert(
        "You need to grant this page permission to access your webcam.",
      );
    } else {
      console.error(`getUserMedia error: ${error.name}`, error);
    }
  }).finally(() => {
    $("#webcamConfirmBtn").removeClass("is-loading");
  });
}
function webcamPermitRequest(elm){
  $(elm).addClass('is-loading')
  navigator.mediaDevices.getUserMedia({audio: false, video: true}).then((stream) => {
    stream.getTracks().forEach(function(track) {
      track.stop();
    });
    return getDevices().then(() => {
      $("#webcamSelectModal").addClass('is-active')
    });
  }).catch((error) => {
    if (error.name === "NotAllowedError") {
      $("#webcamBlockedModal").addClass('is-active')
    } else {
      console.error(`getUserMedia error: ${error.name}`, error);
    }
  }).finally(()=>{
    closeModalAuto("#webcamPermitReqModal");
    $(elm).removeClass('is-loading')
  });
}
function setUp(elm){
  $(elm).addClass('is-loading')
  // BUG: Firefox no support navigator.permissions.query with 'camera'
  navigator.permissions.query({ name: "camera" }).then(res => {
      if (res.state == "granted"){
        getDevices().then(() => {
          $("#webcamSelectModal").addClass('is-active')
        });
      }
      else if (res.state === "prompt") {
        $("#webcamPermitReqModal").addClass('is-active')
      }
      else{
        $("#webcamBlockedModal").addClass('is-active')
      }
  }).catch((err) => {
    if (err.message == "Permissions.query: 'camera' (value of 'name' member of PermissionDescriptor) is not a valid value for enumeration PermissionName."){
      $("#webcamPermitReqModal").addClass('is-active');
    }
  })
}
function gameInit(elm){
  $(elm).addClass('is-loading')
  if (!mediapipeInitialised){
    return setTimeout(() => {gameInit(elm)}, 1000);
  }
  return page2Init().then(() => {
    closeModal(elm.parentElement);
    $("#pg2").removeClass("hidden")
    $("#pg1").animate({right: "100%"}, 1000, () => {
      $("#pg1").addClass("hidden").css("right","0%");
      $(elm).removeClass('is-loading')
    });
  });

}
function page1Init(){
  $("#pg1 #startBtn").click((event) => {setUp(event.target)})
  $("#webcamSelectModal button.delete").click((event) => { closeModal(event.target, true, true) });
  $("#webcamSelectModal .select").on('change', webcamStart);
  $("#webcamSelectModal #webcamConfirmBtn").click((event) => {gameInit(event.target)});
  $("#webcamPermitReqModal button.delete").click(() => {closeModal(event.target, true)});
  $("#webcamPermitReqModal #webcamReqBtn").click(() => {webcamPermitRequest(event.target)});
  $("#webcamBlockedModal button.delete").click(() => {closeModal(event.target, true)});
}




//Page 2
let video;
let canvasElement;
let canvasCtx;
let drawingUtils;
let cursor_hover_elm = [null, null];

async function page2Init(){
  document.getElementById("cursor-container").classList.add("is-active");
  video = document.getElementById("baseCameraIn");
  canvasElement = document.getElementById("canvas");
  canvasCtx = canvasElement.getContext("2d");
  drawingUtils = new DrawingUtils(canvasCtx);
  //poseLandmarker.setOptions({canvas: canvasCtx});
  console.dir(drawingUtils);
  document.getElementById('baseCameraIn').srcObject = activeCamStream;
  document.getElementById('baseCameraIn').play();
  await waitForVidInit()
  setVideoDimensions();
  window.onresize = setVideoDimensions;
  predictionActive = true;
  try{
    await predictWebcam();
  }
  catch(e){
    notifi('is-danger','Error','A fatal error has occured. <br>Please refresh the page!')
    throw e;
  }
  activePageEventLoop = (landmarks) => {
    if (landmarks){
      // //document.getElementById("dummy-cursor").style.setProperty("--cursor-x", (landmarks[15].y - landmarks[19].y)*10);
      // console.log((landmarks[15].y - landmarks[19].y)*100);
      // // if (landmarks[11].z - landmarks[19].z > 0.6){
      // // }
      // if ( landmarks[19].y < 1 && ((landmarks[15].y - landmarks[19].y)*100 < 8)){
      //   $("#left-hand-container").addClass('hover');
      // }
      // else{
      //   $("#left-hand-container").removeClass('hover');
      // }
    }
  };
  //setVideoDimensionsLoop();
}
async function waitForVidInit(){
  while (video.videoWidth == 0) {
    await new Promise(r => setTimeout(r, 100));
  }
  while (!mediapipeInitialised) {
    await new Promise(r => setTimeout(r, 100));
  }
}

function setVideoDimensions(){
  let scalingWidth = document.documentElement.clientWidth/video.videoWidth
  let scalingHeight = document.documentElement.clientHeight/video.videoHeight
  let scaling = Math.max(scalingWidth, scalingHeight)
  canvasElement.style.width = (video.videoWidth*scaling)+"px";
  canvasElement.style.height = (video.videoHeight*scaling)+"px";
  video.style.width = (video.videoWidth*scaling)+"px";
  video.style.height = (video.videoHeight*scaling)+"px";
}
/*function setVideoDimensionsLoop(){
  setVideoDimensions()
  return setTimeout(setVideoDimensionsLoop,1000)
}*/
function getHoverElement(landmark){
  let elm;
  if (mirror){
    elm = document.elementsFromPoint(document.documentElement.clientWidth - landmark.x*document.documentElement.clientWidth,landmark.y*document.documentElement.clientHeight);
  }
  else{
    elm = document.elementsFromPoint(landmark.x*document.documentElement.clientWidth,landmark.y*document.documentElement.clientHeight);
  }
  if (elm[1] && elm[1].id == 'cursor-container'){
    return elm[2];
  }
  if (elm[0] && elm[0].id == 'cursor-container'){
    return elm[1];
  }
  else{
    return elm[0]
  }
}
function handleCursor(i, current_hover_elm){
  if (current_hover_elm[i] && current_hover_elm[i].id != '' && (!cursor_hover_elm[i] || current_hover_elm[i].id != cursor_hover_elm[i].id)){
    if(cursor_hover_elm[i]){
      console.log(`end hover ${i}: ${cursor_hover_elm[i].id}`);
      cursor_hover_elm[i].classList.remove('hover');
      cursor_hover_elm[i].blur();
    }
    cursor_hover_elm[i] = current_hover_elm[i];
    console.log(`start hover ${i}: ${current_hover_elm[i].id}`);
    current_hover_elm[i].classList.add('hover');
    current_hover_elm[i].focus();
  }
  else if (!current_hover_elm[i] && cursor_hover_elm[i]) {
    console.log(`end hover ${i}: ${cursor_hover_elm[i].id}`);
    cursor_hover_elm[i].classList.remove('hover');
    cursor_hover_elm[i].blur();
    cursor_hover_elm[i] = null;
  }
}


async function predictWebcam() {
  // WARNING: EXPECT EXTREMELY SLOW PERFORMANCE ON FIREFOX
  let startTimeMs = performance.now();
  poseLandmarker.detectForVideo(video, startTimeMs, (result) => {
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.heraiseight);
    canvasCtx.drawImage(video, 0, 0, canvasElement.width, canvasElement.height);
    //console.dir(canvasCtx)
    if (false && result.segmentationMasks.length > 0) {
      /*const mask = result.segmentationMasks[0].containers;

      //console.dir(result.segmentationMasks[0]);

      // Create an ImageData object with the same dimensions as the video
      const imageData = canvasCtx.getImageData(0, 0, canvasElement.width, canvasElement.height);
      const data = imageData.data;
      //console.dir(data);

      for (let i = 0; i < data.length; i += 4) {
        const alpha = mask[i / 4] / 10 * 255; // Normalize the alpha value
        data[i + 3] = alpha; // Set alpha channel
      }

      // Clear the canvas and draw the masked image
      canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
      canvasCtx.putImageData(imageData, 0, 0);*/

      /* CANVAS
      let imageData = canvasCtx.getImageData(0,0,video.videoWidth,video.videoHeight);//.data;
      canvasCtx.putImageData(imageData, 0, 0);
      */



      //OLD CODE TO TRY AND SEGMANT MASK
      if (false){
        //let imageData = canvasCtx.getImageData(0,0,canvasElement.width,canvasElement.height).data;
        let mask = result.segmentationMasks[0].getAsFloat32Array();
        let j = 0;
        /*let min = 10000;
        let max = 0;*/
        for (let i = 0; i < mask.length; ++i) {
          /*min = Math.min(min, mask[i]);
          max = Math.max(max, mask[i]);*/
          /*const maskVal = Math.round(mask[i] * 255.0);
          const legendColor = legendColors[maskVal % legendColors.length];
          imageData[j] = (legendColor[0] + imageData[j]) / 2;
          imageData[j + 1] = (legendColor[1] + imageData[j + 1]) / 2;
          imageData[j + 2] = (legendColor[2] + imageData[j + 2]) / 2;
          imageData[j + 3] = (legendColor[3] + imageData[j + 3]) / 2;*/
          if (mask[i] > 0.5){
            /*imageData[j] = 255;//(legendColor[0] + imageData[j]) / 2;
            imageData[j + 1] = 255;//(legendColor[1] + imageData[j + 1]) / 2;
            imageData[j + 2] = 255;//(legendColor[2] + imageData[j + 2]) / 2;
            imageData[j + 3] = 255;//(legendColor[3] + imageData[j + 3]) / 2;*/
          }
          else{
            imageData[j] = 0;
            imageData[j + 1] = 0;
            imageData[j + 2] = 0;
            imageData[j + 3] = 0;
          }
          j += 4;
        }
        //console.log(min,max)
        const uint8Array = new Uint8ClampedArray(imageData.buffer);
        const dataNew = new ImageData(
          uint8Array,
          video.videoWidth,
          video.videoHeight
        );
        canvasCtx.putImageData(dataNew, 0, 0);
      }
    }
    //END OF OLD CODE TO TRY AND  ADD SEGMANT MASK



    //console.dir(result);
    /*for (const landmark of result.landmarks) {
      drawingUtils.drawLandmarks(landmark, {
        radius: (data) => DrawingUtils.lerp(data.from.z, -0.15, 0.1, 5, 1)
      });
      drawingUtils.drawConnectors(landmark, PoseLandmarker.POSE_CONNECTIONS);
    }*/
    const landmarks = result.landmarks[0]
    if (landmarks){
      document.getElementById("left-hand-cursor").style.setProperty("--cursor-x", landmarks[20].x);
      document.getElementById("left-hand-cursor").style.setProperty("--cursor-y", landmarks[20].y);
      document.getElementById("right-hand-cursor").style.setProperty("--cursor-x", landmarks[19].x);
      document.getElementById("right-hand-cursor").style.setProperty("--cursor-y", landmarks[19].y);
      // document.getElementById("right-hand-cursor").style.setProperty("--cursor-x", landmarks[15].x);
      // document.getElementById("right-hand-cursor").style.setProperty("--cursor-y", landmarks[15].y);
      if (average([landmarks[12].y, landmarks[11].y]) < 0.6){
        //document.getElementById("cursor-msg").innerHTML = "You are too far from the camera!<br>Please come closer to the camera!"
        document.getElementById("cursor-msg").innerHTML = "Please move the camera higher!"
        document.getElementById("cursor-msg").classList.add('is-active');
      }
      else if (average([landmarks[12].y, landmarks[11].y]) > 0.8){
        //document.getElementById("cursor-msg").innerHTML = "You are too far from the camera!<br>Please come closer to the camera!"
        document.getElementById("cursor-msg").innerHTML = "Please move the camera lower!"
        document.getElementById("cursor-msg").classList.add('is-active');
      }
      else{
        document.getElementById("cursor-msg").classList.remove('is-active');
        document.getElementById("left-hand-cursor").classList.remove('is-gone');
        document.getElementById("right-hand-cursor").classList.remove('is-gone');
      }

      const current_hover_elm = [getHoverElement(landmarks[20]), getHoverElement(landmarks[19])];
      //console.dir(current_hover_elm);
      //console.log(landmarks[15].z);

      //handleCursor(0, current_hover_elm);
      //handleCursor(1, current_hover_elm);
    }
    else{
      document.getElementById("cursor-msg").innerHTML = "Please Stand in the view of the camera!"
      document.getElementById("cursor-msg").classList.add('is-active');
      document.getElementById("left-hand-cursor").classList.add('is-gone');
      document.getElementById("right-hand-cursor").classList.add('is-gone');
      cursor_hover_elm = [null,null];
      handleCursor(0, [null,null]);
      handleCursor(1, [null,null]);
    }
    canvasCtx.restore();
    if (activePageEventLoop){
      activePageEventLoop(landmarks);
    }
  });
  // Call this function again to keep predicting when the browser is ready.
  if (predictionActive) {
    window.requestAnimationFrame(predictWebcam);
  }
}




$(document).ready(function() {
  initUtils()
  page1Init()
});
