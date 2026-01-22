// ==================== CONFIGURATION & CONSTANTS ====================

// Local Storage Keys
const STORAGE_KEYS = {
    BMI_HISTORY: 'bmi_history',
    WATER_COUNT: 'water_count',
    WATER_DATE: 'water_date',
    CALORIE_GOAL: 'calorie_goal',
    CALORIE_CONSUMED: 'calorie_consumed',
    CALORIE_DATE: 'calorie_date',
    EXERCISE_LOG: 'exercise_log'
};

// Health Tips Database
const healthTipsDatabase = {
    nutrition: [
        'Drink at least 8 glasses of water daily to stay hydrated.',
        'Eat a variety of colorful fruits and vegetables daily.',
        'Include lean protein in every meal for sustained energy.',
        'Limit processed foods and added sugars in your diet.',
        'Eat whole grains instead of refined grains for better nutrition.',
        'Plan your meals ahead to make healthier choices.',
        'Read nutrition labels to understand what you\'re eating.',
        'Portion control is key - use smaller plates if needed.'
    ],
    exercise: [
        'Aim for 30 minutes of moderate exercise at least 5 days a week.',
        'Take breaks to stretch every hour if you sit for long periods.',
        'Include both cardio and strength training in your routine.',
        'Start slow and gradually increase workout intensity.',
        'Find activities you enjoy to make exercise sustainable.',
        'Walking is an excellent low-impact exercise for everyone.',
        'Warm up before exercise and cool down afterwards.',
        'Consistency matters more than intensity - stay regular.'
    ],
    mental: [
        'Practice mindfulness or meditation for 10 minutes daily.',
        'Connect with friends and family regularly for emotional wellbeing.',
        'Take regular breaks from screens and social media.',
        'Practice gratitude by writing down 3 things you\'re thankful for daily.',
        'Don\'t hesitate to seek professional help when needed.',
        'Set boundaries to protect your mental health.',
        'Practice deep breathing when feeling stressed.',
        'Engage in hobbies that bring you joy and relaxation.'
    ],
    sleep: [
        'Adults need 7-9 hours of quality sleep each night.',
        'Maintain a consistent sleep schedule, even on weekends.',
        'Create a relaxing bedtime routine to wind down.',
        'Keep your bedroom cool, dark, and quiet for better sleep.',
        'Avoid caffeine and screens at least 2 hours before bed.',
        'Exercise regularly, but not close to bedtime.',
        'Limit daytime naps to 20-30 minutes.',
        'Invest in a comfortable mattress and pillows.'
    ]
};

// Global chart variable
let bmiChart = null;

// ==================== INITIALIZATION ====================

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    console.log('Initializing HealthTrack Pro...');
    
    // Load all data
    loadBMIHistory();
    loadWaterCount();
    loadExerciseLog();
    loadHealthTips();
    updateWeeklyStats();
    checkDailyReset();
    
    // Setup navigation
    setupNavigation();
    
    // Setup event listeners
    setupEventListeners();
    
    console.log('HealthTrack Pro initialized successfully!');
}

function setupNavigation() {
    // Smooth scroll for navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            scrollToSection(targetId);
        });
    });
}

function setupEventListeners() {
    // Enter key listeners for forms
    const heightInput = document.getElementById('height');
    const weightInput = document.getElementById('weight');
    
    if (heightInput && weightInput) {
        heightInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') calculateBMI();
        });
        weightInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') calculateBMI();
        });
    }
    
    // Calorie form enter key
    const caloriesConsumedInput = document.getElementById('caloriesConsumed');
    if (caloriesConsumedInput) {
        caloriesConsumedInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') logCalories();
        });
    }
}

function checkDailyReset() {
    const today = new Date().toDateString();
    
    // Reset water count if new day
    const lastWaterDate = localStorage.getItem(STORAGE_KEYS.WATER_DATE);
    if (lastWaterDate !== today) {
        localStorage.setItem(STORAGE_KEYS.WATER_COUNT, '0');
        localStorage.setItem(STORAGE_KEYS.WATER_DATE, today);
    }
    
    // Reset calorie tracking if new day
    const lastCalorieDate = localStorage.getItem(STORAGE_KEYS.CALORIE_DATE);
    if (lastCalorieDate !== today) {
        localStorage.setItem(STORAGE_KEYS.CALORIE_CONSUMED, '0');
        localStorage.setItem(STORAGE_KEYS.CALORIE_DATE, today);
    }
}

// ==================== UTILITY FUNCTIONS ====================

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
    });
}

function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
}

function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        padding: 15px 25px;
        background: ${type === 'success' ? '#4CAF50' : '#f44336'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ==================== BMI CALCULATOR ====================

function calculateBMI() {
    const height = parseFloat(document.getElementById('height').value);
    const weight = parseFloat(document.getElementById('weight').value);
    const resultDiv = document.getElementById('bmiResult');
    
    // Validation
    if (!height || !weight) {
        showResult(resultDiv, 'Please enter both height and weight.', '#f44336');
        return;
    }
    
    if (height <= 0 || weight <= 0) {
        showResult(resultDiv, 'Please enter valid positive numbers.', '#f44336');
        return;
    }
    
    if (height > 96 || weight > 1100) {
        showResult(resultDiv, 'Please enter realistic values.', '#f44336');
        return;
    }
    
    // Calculate BMI (weight in lbs, height in inches)
    const bmi = ((weight / (height * height)) * 703).toFixed(2);
    
    // Determine category and color
    const { category, color, recommendation } = getBMICategory(parseFloat(bmi));
    
    // Display result
    resultDiv.style.backgroundColor = color + '20';
    resultDiv.style.borderLeft = `5px solid ${color}`;
    resultDiv.innerHTML = `
        <div style="text-align: center;">
            <h3 style="color: ${color}; margin-bottom: 10px; font-size: 1.5rem;">
                Your BMI: ${bmi}
            </h3>
            <p style="color: #666; font-size: 1.1rem; margin-bottom: 5px;">
                Category: <strong>${category}</strong>
            </p>
            <p style="color: #999; font-size: 0.9rem; font-style: italic;">
                ${recommendation}
            </p>
        </div>
    `;
    resultDiv.classList.add('show');
    
    // Save to history
    saveBMIRecord(height, weight, bmi, category);
    
    // Show success notification
    showNotification('BMI calculated and saved successfully!');
}

function getBMICategory(bmi) {
    if (bmi < 18.5) {
        return {
            category: 'Underweight',
            color: '#2196F3',
            recommendation: 'Consider consulting a healthcare provider about healthy weight gain.'
        };
    } else if (bmi >= 18.5 && bmi < 25) {
        return {
            category: 'Normal Weight',
            color: '#4CAF50',
            recommendation: 'Great job! Maintain your healthy lifestyle.'
        };
    } else if (bmi >= 25 && bmi < 30) {
        return {
            category: 'Overweight',
            color: '#FF9800',
            recommendation: 'Consider increasing physical activity and monitoring your diet.'
        };
    } else {
        return {
            category: 'Obese',
            color: '#f44336',
            recommendation: 'Consult a healthcare provider for personalized guidance.'
        };
    }
}

function showResult(element, message, color) {
    element.style.backgroundColor = color + '20';
    element.style.borderLeft = `5px solid ${color}`;
    element.innerHTML = `<p style="color: ${color}; text-align: center;">${message}</p>`;
    element.classList.add('show');
}

function saveBMIRecord(height, weight, bmi, category) {
    const history = JSON.parse(localStorage.getItem(STORAGE_KEYS.BMI_HISTORY) || '[]');
    
    const record = {
        id: Date.now(),
        date: new Date().toISOString(),
        height: parseFloat(height),
        weight: parseFloat(weight),
        bmi: parseFloat(bmi),
        category: category
    };
    
    history.unshift(record);
    
    // Keep only last 20 records
    if (history.length > 20) {
        history.length = 20;
    }
    
    localStorage.setItem(STORAGE_KEYS.BMI_HISTORY, JSON.stringify(history));
    
    // Reload history display
    loadBMIHistory();
}

function loadBMIHistory() {
    const history = JSON.parse(localStorage.getItem(STORAGE_KEYS.BMI_HISTORY) || '[]');
    const historyDiv = document.getElementById('bmiHistory');
    
    if (!historyDiv) return;
    
    if (history.length === 0) {
        historyDiv.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #999;">
                <i class="fas fa-chart-line" style="font-size: 3rem; margin-bottom: 15px; opacity: 0.3;"></i>
                <p>No BMI records yet.</p>
                <p>Calculate your first BMI above to start tracking!</p>
            </div>
        `;
        return;
    }
    
    // Display last 10 records
    historyDiv.innerHTML = history.slice(0, 10).map((record, index) => {
        const { color } = getBMICategory(record.bmi);
        return `
            <div class="history-item" style="border-left: 4px solid ${color};">
                <div>
                    <strong>${formatDate(record.date)}</strong>
                    <br>
                    <small style="color: #999;">${formatTime(record.date)}</small>
                </div>
                <div style="text-align: center;">
                    <strong style="color: ${color}; font-size: 1.2rem;">BMI: ${record.bmi}</strong>
                    <br>
                    <small>${record.category}</small>
                </div>
                <div style="text-align: right;">
                    <span style="color: #666;">${record.height}"</span>
                    <br>
                    <span style="color: #666;">${record.weight} lbs</span>
                </div>
            </div>
        `;
    }).join('');
    
    // Update chart
    updateBMIChart(history);
}

function updateBMIChart(history) {
    const canvas = document.getElementById('bmiChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Destroy existing chart if it exists
    if (bmiChart) {
        bmiChart.destroy();
    }
    
    if (history.length === 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
    }
    
    // Reverse to show chronological order
    const sortedHistory = history.slice().reverse();
    
    const labels = sortedHistory.map(r => formatDate(r.date));
    const data = sortedHistory.map(r => parseFloat(r.bmi));
    
    bmiChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'BMI Over Time',
                data: data,
                borderColor: '#4CAF50',
                backgroundColor: 'rgba(76, 175, 80, 0.1)',
                tension: 0.4,
                fill: true,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointBackgroundColor: '#4CAF50',
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `BMI: ${context.parsed.y}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    min: Math.max(0, Math.min(...data) - 2),
                    max: Math.max(...data) + 2,
                    title: {
                        display: true,
                        text: 'BMI Value',
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Date',
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// ==================== CALORIE CALCULATOR ====================

function calculateCalories() {
    const age = parseFloat(document.getElementById('age').value);
    const gender = document.getElementById('gender').value;
    const height = parseFloat(document.getElementById('calHeight').value);
    const weight = parseFloat(document.getElementById('calWeight').value);
    const activityLevel = parseFloat(document.getElementById('activityLevel').value);
    const resultDiv = document.getElementById('calorieResult');
    
    // Validation
    if (!age || !height || !weight) {
        showResult(resultDiv, 'Please enter all required values.', '#f44336');
        return;
    }
    
    if (age <= 0 || height <= 0 || weight <= 0) {
        showResult(resultDiv, 'Please enter valid positive numbers.', '#f44336');
        return;
    }
    
    if (age > 120 || height > 96 || weight > 1100) {
        showResult(resultDiv, 'Please enter realistic values.', '#f44336');
        return;
    }
    
    // Convert US measurements to metric for Mifflin-St Jeor Equation
    const heightInCm = height * 2.54;
    const weightInKg = weight / 2.20462;
    
    // Mifflin-St Jeor Equation for BMR
    let bmr;
    if (gender === 'male') {
        bmr = 10 * weightInKg + 6.25 * heightInCm - 5 * age + 5;
    } else {
        bmr = 10 * weightInKg + 6.25 * heightInCm - 5 * age - 161;
    }
    
    // Calculate TDEE (Total Daily Energy Expenditure)
    const tdee = Math.round(bmr * activityLevel);
    const loseWeight = tdee - 500;
    const gainWeight = tdee + 500;
    
    // Display result
    resultDiv.style.backgroundColor = '#4CAF5020';
    resultDiv.style.borderLeft = '5px solid #4CAF50';
    resultDiv.innerHTML = `
        <div style="text-align: center;">
            <h3 style="color: #4CAF50; margin-bottom: 15px;">Daily Calorie Needs</h3>
            <p style="font-size: 2.5rem; font-weight: bold; color: #333; margin: 20px 0;">
                ${tdee} <span style="font-size: 1.2rem; color: #666;">cal/day</span>
            </p>
            <div style="background: #f5f5f5; padding: 20px; border-radius: 10px; margin-top: 20px; text-align: left;">
                <p style="color: #666; margin: 10px 0;">
                    <strong style="color: #333;">🎯 Maintain weight:</strong> ${tdee} calories/day
                </p>
                <p style="color: #666; margin: 10px 0;">
                    <strong style="color: #333;">📉 Lose weight:</strong> ${loseWeight} calories/day
                    <br><small style="color: #999; margin-left: 20px;">Lose ~1 lb per week</small>
                </p>
                <p style="color: #666; margin: 10px 0;">
                    <strong style="color: #333;">📈 Gain weight:</strong> ${gainWeight} calories/day
                    <br><small style="color: #999; margin-left: 20px;">Gain ~1 lb per week</small>
                </p>
            </div>
        </div>
    `;
    resultDiv.classList.add('show');
    
    // Save calorie goal
    localStorage.setItem(STORAGE_KEYS.CALORIE_GOAL, tdee);
    
    showNotification('Daily calorie needs calculated!');
}

function logCalories() {
    const consumed = parseFloat(document.getElementById('caloriesConsumed').value);
    const goal = parseInt(localStorage.getItem(STORAGE_KEYS.CALORIE_GOAL)) || 2000;
    const progressDiv = document.getElementById('calorieProgress');
    
    if (!consumed || consumed < 0) {
        showNotification('Please enter a valid calorie amount.', 'error');
        return;
    }
    
    if (consumed > 10000) {
        showNotification('Please enter a realistic calorie amount.', 'error');
        return;
    }
    
    // Save to localStorage
    localStorage.setItem(STORAGE_KEYS.CALORIE_CONSUMED, consumed);
    localStorage.setItem(STORAGE_KEYS.CALORIE_DATE, new Date().toDateString());
    
    // Calculate percentage and remaining
    const percentage = Math.min((consumed / goal) * 100, 100);
    const remaining = Math.max(goal - consumed, 0);
    const over = consumed > goal ? consumed - goal : 0;
    
    // Determine status color
    let statusColor = '#4CAF50';
    let statusMessage = 'On Track';
    if (percentage > 100) {
        statusColor = '#f44336';
        statusMessage = `Over by ${over} calories`;
    } else if (percentage > 90) {
        statusColor = '#FF9800';
        statusMessage = 'Almost at goal';
    } else if (percentage < 50) {
        statusColor = '#2196F3';
        statusMessage = 'Great progress';
    }
    
    // Display progress
    progressDiv.innerHTML = `
        <div style="margin-bottom: 20px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <span style="color: #666;"><strong>Consumed:</strong> ${consumed} cal</span>
                <span style="color: #666;"><strong>Goal:</strong> ${goal} cal</span>
                <span style="color: ${statusColor};"><strong>${statusMessage}</strong></span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${percentage}%; background: ${statusColor};">
                    ${percentage.toFixed(0)}%
                </div>
            </div>
            <div style="text-align: center; margin-top: 15px; font-size: 1.1rem;">
                ${remaining > 0 
                    ? `<span style="color: #4CAF50;">✓ ${remaining} calories remaining</span>` 
                    : `<span style="color: #f44336;">⚠ ${over} calories over goal</span>`
                }
            </div>
        </div>
    `;
    
    showNotification('Calories logged successfully!');
}

// ==================== WATER TRACKER ====================

function addWater() {
    let count = parseInt(localStorage.getItem(STORAGE_KEYS.WATER_COUNT) || '0');
    
    if (count >= 8) {
        showNotification('Daily goal already reached! 🎉', 'success');
        return;
    }
    
    count++;
    localStorage.setItem(STORAGE_KEYS.WATER_COUNT, count);
    localStorage.setItem(STORAGE_KEYS.WATER_DATE, new Date().toDateString());
    
    updateWaterDisplay();
    
    if (count === 8) {
        showNotification('Congratulations! Daily water goal achieved! 💧', 'success');
    } else {
        showNotification(`Glass added! ${8 - count} more to go!`);
    }
}

function resetWater() {
    if (confirm('Are you sure you want to reset your water count for today?')) {
        localStorage.setItem(STORAGE_KEYS.WATER_COUNT, '0');
        updateWaterDisplay();
        showNotification('Water count reset successfully.');
    }
}

function updateWaterDisplay() {
    const count = parseInt(localStorage.getItem(STORAGE_KEYS.WATER_COUNT) || '0');
    const waterCountElement = document.getElementById('waterCount');
    const waterLevelElement = document.getElementById('waterLevel');
    
    if (waterCountElement) {
        waterCountElement.textContent = `${count} / 8 glasses`;
    }
    
    if (waterLevelElement) {
        const percentage = (count / 8) * 100;
        waterLevelElement.style.height = `${percentage}%`;
        
        // Add wave animation when filling
        if (count > 0) {
            waterLevelElement.style.animation = 'wave 2s ease-in-out infinite';
        }
    }
}

function loadWaterCount() {
    // Check if it's a new day
    const today = new Date().toDateString();
    const lastDate = localStorage.getItem(STORAGE_KEYS.WATER_DATE);
    
    if (lastDate !== today) {
        localStorage.setItem(STORAGE_KEYS.WATER_COUNT, '0');
        localStorage.setItem(STORAGE_KEYS.WATER_DATE, today);
    }
    
    updateWaterDisplay();
}

// ==================== EXERCISE LOG ====================

function logExercise() {
    const type = document.getElementById('exerciseType').value;
    const duration = parseFloat(document.getElementById('duration').value);
    const calories = parseFloat(document.getElementById('caloriesBurned').value);
    
    // Validation
    if (!duration || !calories) {
        showNotification('Please enter both duration and calories burned.', 'error');
        return;
    }
    
    if (duration <= 0 || calories <= 0) {
        showNotification('Please enter valid positive numbers.', 'error');
        return;
    }
    
    if (duration > 480 || calories > 5000) {
        showNotification('Please enter realistic values.', 'error');
        return;
    }
    
    // Get existing exercises
    const exercises = JSON.parse(localStorage.getItem(STORAGE_KEYS.EXERCISE_LOG) || '[]');
    
    // Create new exercise entry
    const exercise = {
        id: Date.now(),
        date: new Date().toISOString(),
        type: type,
        duration: parseFloat(duration),
        calories: parseFloat(calories)
    };
    
    // Add to beginning of array
    exercises.unshift(exercise);
    
    // Keep only last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const filtered = exercises.filter(ex => new Date(ex.date) > thirtyDaysAgo);
    
    // Save to localStorage
    localStorage.setItem(STORAGE_KEYS.EXERCISE_LOG, JSON.stringify(filtered));
    
    // Clear form
    document.getElementById('duration').value = '';
    document.getElementById('caloriesBurned').value = '';
    
    // Reload displays
    loadExerciseLog();
    updateWeeklyStats();
    
    showNotification('Exercise logged successfully! 💪');
}

function loadExerciseLog() {
    const exercises = JSON.parse(localStorage.getItem(STORAGE_KEYS.EXERCISE_LOG) || '[]');
    const listDiv = document.getElementById('exerciseList');
    
    if (!listDiv) return;
    
    if (exercises.length === 0) {
        listDiv.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #999;">
                <i class="fas fa-running" style="font-size: 3rem; margin-bottom: 15px; opacity: 0.3;"></i>
                <p>No exercises logged yet.</p>
                <p>Start tracking your workouts above!</p>
            </div>
        `;
        return;
    }
    
    // Display last 10 exercises
    listDiv.innerHTML = exercises.slice(0, 10).map((ex, index) => `
        <div class="exercise-item">
            <div>
                <strong style="color: #333; font-size: 1.1rem;">
                    <i class="fas fa-${getExerciseIcon(ex.type)}"></i> ${ex.type}
                </strong>
                <br>
                <small style="color: #999;">${formatDate(ex.date)} at ${formatTime(ex.date)}</small>
            </div>
            <div style="text-align: center;">
                <i class="fas fa-clock" style="color: #2196F3;"></i>
                <strong> ${ex.duration}</strong> min
            </div>
            <div style="text-align: center;">
                <i class="fas fa-fire" style="color: #FF5722;"></i>
                <strong> ${ex.calories}</strong> cal
            </div>
            <div style="text-align: right;">
                <button onclick="deleteExercise(${ex.id})" style="background: #f44336; color: white; border: none; padding: 5px 10px; border-radius: 5px; cursor: pointer; font-size: 0.9rem;">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function deleteExercise(id) {
    if (confirm('Are you sure you want to delete this exercise?')) {
        let exercises = JSON.parse(localStorage.getItem(STORAGE_KEYS.EXERCISE_LOG) || '[]');
        exercises = exercises.filter(ex => ex.id !== id);
        localStorage.setItem(STORAGE_KEYS.EXERCISE_LOG, JSON.stringify(exercises));
        
        loadExerciseLog();
        updateWeeklyStats();
        showNotification('Exercise deleted successfully.');
    }
}

function getExerciseIcon(type) {
    const icons = {
        'Running': 'running',
        'Walking': 'walking',
        'Cycling': 'biking',
        'Swimming': 'swimmer',
        'Weight Training': 'dumbbell',
        'Yoga': 'spa',
        'Other': 'heartbeat'
    };
    return icons[type] || 'heartbeat';
}

function updateWeeklyStats() {
    const exercises = JSON.parse(localStorage.getItem(STORAGE_KEYS.EXERCISE_LOG) || '[]');
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    // Filter to last 7 days
    const weeklyExercises = exercises.filter(ex => new Date(ex.date) > oneWeekAgo);
    
    // Calculate totals
    const totalWorkouts = weeklyExercises.length;
    const totalMinutes = weeklyExercises.reduce((sum, ex) => sum + ex.duration, 0);
    const totalCalories = weeklyExercises.reduce((sum, ex) => sum + ex.calories, 0);
    
    // Update displays
    const workoutsElement = document.getElementById('totalWorkouts');
    const minutesElement = document.getElementById('totalMinutes');
    const caloriesElement = document.getElementById('totalCaloriesBurned');
    
    if (workoutsElement) workoutsElement.textContent = totalWorkouts;
    if (minutesElement) minutesElement.textContent = totalMinutes;
    if (caloriesElement) caloriesElement.textContent = totalCalories.toLocaleString();
}

// ==================== HEALTH TIPS ====================

function loadHealthTips() {
    const categories = ['nutrition', 'exercise', 'mental', 'sleep'];
    
    categories.forEach(category => {
        const tips = healthTipsDatabase[category];
        const randomIndex = Math.floor(Math.random() * tips.length);
        const randomTip = tips[randomIndex];
        
        const tipElement = document.getElementById(`${category}Tip`);
        if (tipElement) {
            // Fade out
            tipElement.style.transition = 'opacity 0.5s ease';
            tipElement.style.opacity = '0';
            
            setTimeout(() => {
                tipElement.textContent = randomTip;
                // Fade in
                tipElement.style.opacity = '1';
            }, 300);
        }
    });
}

// ==================== WEEKLY STATS ====================