console.log('Moment.js loaded:', typeof moment !== 'undefined');
const timezoneSelect = document.getElementById('timezone-select');
const digitalTime = document.getElementById('digital-time');
let currentTimezone = moment.tz.guess();

function populateTimezones() {
    const timezones = moment.tz.names();
    timezones.forEach(timezone => {
        const option = document.createElement('option');
        option.value = timezone;
        option.textContent = timezone;
        if (timezone === currentTimezone) {
            option.selected = true;
        }
        timezoneSelect.appendChild(option);
    });
}

function setTime() {
	console.log('setTime function called');
    const now = moment().tz(currentTimezone);
    const seconds = now.seconds();
    const minutes = now.minutes();
    const hours = now.hours();

    const secondDegrees = (seconds / 60) * 360;
    const minuteDegrees = ((minutes + seconds / 60) / 60) * 360;
    const hourDegrees = ((hours % 12 + minutes / 60) / 12) * 360;

    document.querySelector('.second-hand').style.transform = `translateX(-50%) rotate(${secondDegrees}deg)`;
    document.querySelector('.minute-hand').style.transform = `translateX(-50%) rotate(${minuteDegrees}deg)`;
    document.querySelector('.hour-hand').style.transform = `translateX(-50%) rotate(${hourDegrees}deg)`;

    // Update digital time with day of the week
    const dayOfWeek = now.format('dddd');
    const dateTime = now.format('YYYY-MM-DD HH:mm:ss');
    
    digitalTime.innerHTML = '';
    const dayElement = document.createElement('div');
    dayElement.textContent = dayOfWeek;
    const dateTimeElement = document.createElement('div');
    dateTimeElement.textContent = dateTime;
    
    digitalTime.appendChild(dayElement);
    digitalTime.appendChild(dateTimeElement);
	console.log('Day of week:', moment().tz(currentTimezone).format('dddd'));
}


function createConnectingLines() {
    const connectingLinesContainer = document.querySelector('.connecting-lines');
    const angles = [0, 30, 60, 90, 120, 150];
    
    angles.forEach(angle => {
        const line = document.createElement('div');
        line.classList.add('connecting-line');
        line.style.transform = `translateY(-50%) rotate(${angle}deg)`;
        connectingLinesContainer.appendChild(line);
    });
}

function createHourMarks() {
    const hourMarksContainer = document.querySelector('.hour-marks');
    for (let i = 0; i < 12; i++) {
        const mark = document.createElement('div');
        mark.classList.add('hour-mark');
        mark.style.transform = `translateX(-50%) rotate(${i * 30}deg)`;
        hourMarksContainer.appendChild(mark);
    }
}

timezoneSelect.addEventListener('change', (e) => {
    currentTimezone = e.target.value;
    setTime();
});

// Initialize clock functionality
function initClock() {
    populateTimezones();
    createHourMarks();
    createConnectingLines();
    setInterval(setTime, 1000);
    setTime();
}

// Call initClock when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', initClock);
