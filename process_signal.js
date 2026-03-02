var chart;
let previousMagnitude = 0;

function incrementStepCount(){
  let stepElement = document.getElementById("num-steps");
  let stepCount = parseInt(stepElement.innerHTML);
  stepElement.innerHTML = stepCount + 1;
}

function incrementEventCount(){
  let counterElement = document.getElementById("num-observed-events");
  let eventCount = parseInt(counterElement.innerHTML);
  counterElement.innerHTML = eventCount + 1;
}

function updateFieldIfNotNull(fieldName, value, precision=6){
  if (value != null)
    document.getElementById(fieldName).innerHTML = value.toFixed(precision);
}

function setupChart() {
  var ctx = document.getElementById('graph').getContext('2d');

  chart = new Chart(ctx, {
    type: 'line',
    data: {
      datasets: [{
        label: 'Acceleration Magnitude',
        borderColor: 'blue',
        fill: false,
        lineTension: 0,
        data: []
      }]
    },
    options: {
      scales: {
        xAxes: [{
          type: 'realtime',
          realtime: {
            duration: 10000,     // show last 10 seconds
            refresh: 50,         // refresh every 50ms
            delay: 0,
            pause: true
          }
        }],
        yAxes: [{
          ticks: {
            suggestedMin: -5,
            suggestedMax: 20
          }
        }]
      }
    }
  });
}

function showMotionData(event) {
  updateFieldIfNotNull('Accelerometer_x', event.acceleration.x);
  updateFieldIfNotNull('Accelerometer_y', event.acceleration.y);
  updateFieldIfNotNull('Accelerometer_z', event.acceleration.z);

  updateFieldIfNotNull('Gyroscope_z', event.rotationRate.alpha);
  updateFieldIfNotNull('Gyroscope_x', event.rotationRate.beta);
  updateFieldIfNotNull('Gyroscope_y', event.rotationRate.gamma);

  incrementEventCount();

  let ax = event.acceleration.x;
  let ay = event.acceleration.y;
  let az = event.acceleration.z;

  if (ax == null) {
    updateFieldIfNotNull('last-magnitude', "Reading not available");
    return;
  }
  let magnitude = Math.sqrt(ax*ax + ay*ay + az*az);
  console.log(magnitude);
  updateFieldIfNotNull('last-magnitude', magnitude);
  //TODO: update chart with data
  chart.data.datasets[0].data.push({
      x: Date.now(),
      y: magnitude
  });

  chart.update({preservation: true});
}

function countSteps(event) {
  //TODO: count steps. You will likely need to store previous values, you can do so in an array scoped outside of this function.
  //   let ax = event.acceleration.x;
  // let ay = event.acceleration.y;
  // let az = event.acceleration.z;

  // if (ax == null) return;

  // let magnitude = Math.sqrt(ax*ax + ay*ay + az*az);
  // console.log(magnitude);

  // let lastStepTime = 0;
  // let threshold = 1.2;  // temporary guess
  // //call incrementStepCount() when a step is detected.
  // let now = Date.now();
  // if (magnitude > threshold && now - lastStepTime > 300) {
  //   incrementStepCount();
  //   lastStepTime = now;
  // }
}

window.addEventListener('load', () => {
  setupChart();
  let is_running = false;
  let start_button = document.getElementById("start_button");
  start_button.onclick = function(e) {
    e.preventDefault();
    
    // Request permission for iOS 13+ devices
    if (
      DeviceMotionEvent &&
      typeof DeviceMotionEvent.requestPermission === "function"
    ) {
      DeviceMotionEvent.requestPermission();
    }
    
    if (is_running){
      console.log("Stopping data collection...");
      chart.options.scales.xAxes[0].realtime.pause = true;
      window.removeEventListener("devicemotion", showMotionData);
      window.removeEventListener("devicemotion", countSteps);
      start_button.innerHTML = "Start";
      is_running = false;
    } else{
      console.log("Starting data collection...");
      chart.options.scales.xAxes[0].realtime.pause = false;
      window.addEventListener("devicemotion", showMotionData);
      window.addEventListener("devicemotion", countSteps);
      start_button.innerHTML = "Stop";
      is_running = true;
    }
  };
});