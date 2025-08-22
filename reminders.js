let reminders = [];

function parseTimeInput(input) {
    input = input.toLowerCase().trim();
    let hours = 0;
    let minutes = 0;
    let seconds = 0;

    const hourRegex = /(\d+)\s*h/;
    const minuteRegex = /(\d+)\s*m/;
    const secondRegex = /(\d+)\s*s/;

    const hourMatch = input.match(hourRegex);
    if (hourMatch) {
        hours = parseInt(hourMatch[1]);
    }

    const minuteMatch = input.match(minuteRegex);
    if (minuteMatch) {
        minutes = parseInt(minuteMatch[1]);
    }

    const secondMatch = input.match(secondRegex);
    if (secondMatch) {
        seconds = parseInt(secondMatch[1]);
    }

    return (hours * 3600 + minutes * 60 + seconds) * 1000;
}

function sortReminders() {
    reminders.sort((a, b) => a.targetTime - b.targetTime);
    const remindersList = document.getElementById('reminders-list');
    remindersList.innerHTML = '';
    reminders.forEach(reminder => {
        createReminderElement(reminder);
    });
}

function addReminder() {
    const timeInput = document.getElementById('time-input').value;
    const name = document.getElementById('reminder-name').value || 'Reminder';
    const milliseconds = parseTimeInput(timeInput);

    if (milliseconds === 0) {
        alert("Please enter a valid time (e.g., 1h 30m or 45m 30s)");
        return;
    }

    const targetTime = new Date(Date.now() + milliseconds);

    const reminder = {
        id: Date.now(),
        name: name,
        targetTime: targetTime,
        countdown: null
    };

    reminders.push(reminder);
    sortReminders();
    startReminder(reminder);

    document.getElementById('time-input').value = '';
    document.getElementById('reminder-name').value = '';
}

function truncateUrl(url, maxLength = 50) {
    let displayUrl = url.replace(/^https?:\/\//, '');
    
    if (displayUrl.startsWith('t.me/')) {
        const parts = displayUrl.split('/');
        if (parts.length >= 2) {
            const botPath = parts.slice(0, 2).join('/');
            return botPath;
        }
    }
    
    if (displayUrl.length <= maxLength) return displayUrl;
    
    const urlParts = displayUrl.split('/');
    const domain = urlParts[0];
    
    if (urlParts.length > 1) {
        const firstPath = urlParts[1];
        const combined = `${domain}/${firstPath}`;
        if (combined.length <= maxLength) {
            return combined;
        }
    }
    
    if (domain.length + 5 >= maxLength) {
        return domain.substring(0, maxLength - 3) + '...';
    }
    
    return domain + '/...';
}

function makeTextWithClickableLinks(text) {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.replace(urlRegex, url => {
        const truncatedUrl = truncateUrl(url);
        return `<a href="${url}" target="_blank" title="${url}" style="color: #9cdcfe; text-decoration: underline;">${truncatedUrl}</a>`;
    });
}

function createReminderElement(reminder) {
    const reminderDiv = document.createElement('div');
    reminderDiv.className = 'reminder-row';
    reminderDiv.id = `reminder-${reminder.id}`;
    
    const processedName = makeTextWithClickableLinks(reminder.name);
    
    reminderDiv.innerHTML = `
        <div class="timer">00:00:00</div>
        <div class="status">${processedName} - Set for ${reminder.targetTime.toLocaleTimeString()}</div>
        <button class="delete" onclick="deleteReminder(${reminder.id})">Delete</button>
    `;
    
    document.getElementById('reminders-list').appendChild(reminderDiv);
}

function startReminder(reminder) {
    function updateTimer() {
        const now = new Date();
        const difference = reminder.targetTime - now;

        if (difference <= 0) {
            clearInterval(reminder.countdown);
            const timerElement = document.querySelector(`#reminder-${reminder.id} .timer`);
            const statusElement = document.querySelector(`#reminder-${reminder.id} .status`);
            if (timerElement) timerElement.textContent = "00:00:00";
            if (statusElement) {
                const processedName = makeTextWithClickableLinks(reminder.name);
                statusElement.innerHTML = `${processedName} - Completed!`;
            }
            showNotification(reminder.name);
            return;
        }

        const hours = Math.floor(difference / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        const timerElement = document.querySelector(`#reminder-${reminder.id} .timer`);
        if (timerElement) {
            timerElement.textContent = 
                `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        }
    }

    updateTimer();
    reminder.countdown = setInterval(updateTimer, 1000);
}
function deleteReminder(id) {
    const reminderIndex = reminders.findIndex(r => r.id === id);
    if (reminderIndex !== -1) {
        clearInterval(reminders[reminderIndex].countdown);
        reminders.splice(reminderIndex, 1);
        const element = document.getElementById(`reminder-${id}`);
        if (element) element.remove();
    }
}

function showNotification(name) {
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
    audio.play();
    
    // Check if the browser supports notifications
    if ("Notification" in window) {
        // If permission is not granted, request it
        if (Notification.permission !== "granted") {
            Notification.requestPermission().then(function (permission) {
                if (permission === "granted") {
                    createNotification(name);
                }
            });
        } else {
            // If permission is already granted, create the notification
            createNotification(name);
        }
    }
}

function createNotification(name) {
    const notification = new Notification("Reminder", {
        body: name,
        icon: "path/to/icon.png" // You can add an icon for your notification
    });

    notification.onclick = function () {
        window.focus();
        this.close();
    };
}

// Initialize reminders from local storage if available
function initReminders() {
    const storedReminders = localStorage.getItem('reminders');
    if (storedReminders) {
        reminders = JSON.parse(storedReminders);
        reminders.forEach(reminder => {
            reminder.targetTime = new Date(reminder.targetTime);
            startReminder(reminder);
        });
        sortReminders();
    }
}

// Save reminders to local storage
function saveReminders() {
    localStorage.setItem('reminders', JSON.stringify(reminders));
}

// Call initReminders when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', initReminders);

// Save reminders before the page unloads
window.addEventListener('beforeunload', saveReminders);
