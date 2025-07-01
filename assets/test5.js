import $ from 'jquery';
import { Player } from 'textalive-app-api';

const player = new Player({ app: {token: "TcA8uaS3v2TKzWRW"}, mediaElement: document.getElementById('player')});
let songs;
let currentSongData;
let currentSongIndex;
let editedSongData;

// From https://stackoverflow.com/a/5624139/18573662
function componentToHex(c) {
  var hex = c.toString(16);
  return hex.length == 1 ? "0" + hex : hex;
}
function rgbToHex(rgbString) {
  const [r, g, b] = rgbString.slice(4, -1).split(', ').map(Number);
  return "#" + componentToHex(r) + componentToHex(g) + componentToHex(b);
}
function hexToRgb(hex) {
  var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

let updateMainSeekBar = true;
let updateChordSeekBar = true;
let updateBeatSeekBar = true;
let updatePhraseSeekBar = true;
let updateWordSeekBar = true;
let updateCharSeekBar = true;
function onTimeUpdate(position){
  $("#playPosText").text(`Position: ${position}`)
  if (updateMainSeekBar){
    $("#mainSeek").val(position)
  }
  const currentChord = player.findChord(position)
  if (currentChord){
    $('#chordSeek').attr('min', currentChord.startTime) 
    $('#chordSeek').attr('max', currentChord.endTime)
    if (updateChordSeekBar){
      $('#chordSeek').val(position)
    }
  }
  
  const currentBeat = player.findBeat(position)
  if (currentBeat){
    $('#beatSeek').attr('min', currentBeat.startTime) 
    $('#beatSeek').attr('max', currentBeat.endTime)
    if (updateBeatSeekBar){
      $('#beatSeek').val(position)
    }
  }
  
  if (!player.video){
    return;
  }

  const currentPhrase = player.video.findPhrase(position)
  if (currentPhrase){
    $('#praseText').text(`Phrase: ${currentPhrase.text}`)
    $('#phraseSeek').attr('min', currentPhrase.startTime) 
    $('#phraseSeek').attr('max', currentPhrase.endTime)
    if (updatePhraseSeekBar){
      $('#phraseSeek').val(position)
    }
  }
  else{
    $('#praseText').text('Phrase: ')
    if (updatePhraseSeekBar){
      $('#phraseSeek').val(0)
    }
  }
  
  const currentWord = player.video.findWord(position)
  if (currentWord){
    $('#wordText').text(`Word: ${currentWord.text}`)
    $('#wordSeek').attr('min', currentWord.startTime) 
    $('#wordSeek').attr('max', currentWord.endTime)
    if (updateWordSeekBar){
      $('#wordSeek').val(position)
    }
  }
  else{
    $('#wordText').text('Word: ')
    if (updateWordSeekBar){
      $('#wordSeek').val(0)
    }
  }

  const currentChar = player.video.findChar(position)
  if (currentChar){
    $('#charText').text(`Character: ${currentChar.text}`)
    $('#characterSeek').attr('min', currentChar.startTime) 
    $('#characterSeek').attr('max', currentChar.endTime)
    if (updateCharSeekBar){
      $('#characterSeek').val(position)
    }
  }
  else{
    $('#charText').text('Character: ')
    if (updateCharSeekBar){
      $('#characterSeek').val(0)
    }
  }
  
}



(async () => {
  songs = await (await fetch('./assets/data/songs.json')).json()
  editedSongData = structuredClone(songs);
  $('#output').text(JSON.stringify(editedSongData, null, 2));
  


  player.addListener({
    onTimeUpdate,
  })
  for (let i = 0; i < songs.length; i++){
    $("#songSelect").append($('<option>').val(i).text(songs[i].title))
  }
  $('#mainSeek').on('mousedown', ()=>{updateMainSeekBar = false})
  $('#mainSeek').on('mouseup', ()=>{updateMainSeekBar = true})
  $("#mainSeek").on('change', ()=>{const val = $('#mainSeek').val(); player.requestMediaSeek(val); onTimeUpdate(val)})
  $('#beatSeek').on('mousedown', ()=>{updateBeatSeekBar = false})
  $('#beatSeek').on('mouseup', ()=>{updateBeatSeekBar = true})
  $("#beatSeek").on('change', ()=>{const val = $('#beatSeek').val(); player.requestMediaSeek(val); onTimeUpdate(val)})
  $('#chordSeek').on('mousedown', ()=>{updateChordSeekBar = false})
  $('#chordSeek').on('mouseup', ()=>{updateChordSeekBar = true})
  $("#chordSeek").on('change', ()=>{const val = $('#chordSeek').val(); player.requestMediaSeek(val); onTimeUpdate(val)})
  $('#phraseSeek').on('mousedown', ()=>{updatePhraseSeekBar = false})
  $('#phraseSeek').on('mouseup', ()=>{updatePhraseSeekBar = true})
  $("#phraseSeek").on('change', ()=>{const val = $('#phraseSeek').val(); player.requestMediaSeek(val); onTimeUpdate(val)})
  $('#wordSeek').on('mousedown', ()=>{updateWordSeekBar = false})
  $('#wordSeek').on('mouseup', ()=>{updateWordSeekBar = true})
  $("#wordSeek").on('change', ()=>{const val = $('#wordSeek').val(); player.requestMediaSeek(val); onTimeUpdate(val)})
  $('#characterSeek').on('mousedown', ()=>{updateCharSeekBar = false})
  $('#characterSeek').on('mouseup', ()=>{updateCharSeekBar = true})
  $("#characterSeek").on('change', ()=>{const val = $('#characterSeek').val(); player.requestMediaSeek(val); onTimeUpdate(val)})

  $('#songSelect').on('change', async() => {
    const index = $('#songSelect').val();
    if (index.trim() != ''){
      currentSongIndex = index;
      currentSongData = await player.createFromSongUrl(...songs[Number(index)].textAliveData)
      player.mediaSourceElement.style.display = 'block';
      $("#mainSeek").attr('max', currentSongData.duration)
      
    }
  })
  $('#playBtn').on('click', () => {
    if (player.isPlaying){
      player.requestPause();
      $('#playBtn').text("Play");
    }
    else{
      player.requestPlay();
      $('#playBtn').text("Pause");
    }
  })
  $('#addColorBtn').on('click', () => {
    if (currentSongIndex){
      if (!editedSongData[currentSongIndex].segmentationColoursData){
        editedSongData[currentSongIndex].segmentationColoursData = new Object();
      }
      let currentPos = $("#playPosText").text().replace('Position: ','')
      if (currentPos.trim() == ''){
        currentPos = '0'
      }
      editedSongData[currentSongIndex].segmentationColoursData[Number(currentPos)] = hexToRgb($("#currentTimeColor").val())
      $('#output').text(JSON.stringify(editedSongData, null, 2));
    }
  })
})()


$(() => {
  player.addListener()
  $('[data-color-preset]').each((_, elm) => {
    $(elm).on('click', ()=>{
      $("#currentTimeColor").val(rgbToHex(elm.style.backgroundColor))
    })
  })
})