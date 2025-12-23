// MEOWSUBITES - JavaScript Mini Web Application
// Local Storage Key
const STORAGE_KEY = 'meowsubites_feedback';

// Edit mode tracking
let editMode = false;
let editIndex = -1;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    displayFeedback();
    setupEventListeners();
    setupNavigation();
});

// Setup Event Listeners
function setupEventListeners() {
    // Feedback Form
    document.getElementById('feedbackForm').addEventListener('submit', handleFeedbackSubmit);
    document.getElementById('updateBtn').addEventListener('click', handleFeedbackUpdate);
    document.getElementById('cancelEditBtn').addEventListener('click', cancelEdit);
    
    // Data Management
    document.getElementById('clearAllBtn').addEventListener('click', clearAllData);
    document.getElementById('exportBtn').addEventListener('click', exportData);
    
    // Contact Form
    document.getElementById('contactForm').addEventListener('submit', handleContactSubmit);
}

// Handle Feedback Form Submission
function handleFeedbackSubmit(e) {
    e.preventDefault();
    
    // Get form values
    const name = document.getElementById('customerName').value.trim();
    const email = document.getElementById('customerEmail').value.trim();
    const age = parseInt(document.getElementById('customerAge').value);
    const flavor = document.getElementById('favoriteFlavor').value;
    const rating = document.querySelector('input[name="rating"]:checked')?.value;
    const message = document.getElementById('customerMessage').value.trim();
    
    // Validation
    if (!validateForm(name, email, age, flavor, rating, message)) {
        return;
    }
    
    // Create feedback object
    const feedback = {
        id: Date.now(),
        name,
        email,
        age,
        flavor,
        rating,
        message,
        timestamp: new Date().toISOString()
    };
    
    // Save to local storage
    saveFeedback(feedback);
    
    // Show success message
    showAlert('Success! Your feedback has been saved.', 'success');
    
    // Reset form and display
    document.getElementById('feedbackForm').reset();
    displayFeedback();
}

// Validate Form
function validateForm(name, email, age, flavor, rating, message) {
    // Check required fields
    if (!name || !email || !age || !flavor || !rating || !message) {
        showAlert('Please fill in all required fields.', 'danger');
        return false;
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showAlert('Please enter a valid email address.', 'danger');
        return false;
    }
    
    // Validate age
    if (age < 18) {
        showAlert('You must be 18 years or older to submit feedback.', 'danger');
        return false;
    }
    
    return true;
}

// Save Feedback to Local Storage
function saveFeedback(feedback) {
    let feedbackList = getFeedbackList();
    feedbackList.push(feedback);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(feedbackList));
}

// Get Feedback List from Local Storage
function getFeedbackList() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

// Display Feedback in Table
function displayFeedback() {
    const feedbackList = getFeedbackList();
    const tbody = document.getElementById('feedbackTableBody');
    
    if (feedbackList.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No feedback yet. Be the first to share!</td></tr>';
        return;
    }
    
    tbody.innerHTML = feedbackList.map((item, index) => `
        <tr>
            <td>${escapeHtml(item.name)}</td>
            <td>${escapeHtml(item.email)}</td>
            <td>${item.age}</td>
            <td>${escapeHtml(item.flavor)}</td>
            <td>${'⭐'.repeat(parseInt(item.rating))}</td>
            <td>${escapeHtml(item.message.substring(0, 50))}${item.message.length > 50 ? '...' : ''}</td>
            <td>
                <button class="btn btn-sm btn-warning" onclick="editFeedback(${index})">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteFeedback(${index})">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Edit Feedback
function editFeedback(index) {
    const feedbackList = getFeedbackList();
    const item = feedbackList[index];
    
    // Populate form
    document.getElementById('customerName').value = item.name;
    document.getElementById('customerEmail').value = item.email;
    document.getElementById('customerAge').value = item.age;
    document.getElementById('favoriteFlavor').value = item.flavor;
    document.querySelector(`input[name="rating"][value="${item.rating}"]`).checked = true;
    document.getElementById('customerMessage').value = item.message;
    
    // Switch to edit mode
    editMode = true;
    editIndex = index;
    
    // Toggle buttons
    document.getElementById('submitBtn').style.display = 'none';
    document.getElementById('updateBtn').style.display = 'block';
    document.getElementById('cancelEditBtn').style.display = 'block';
    
    // Scroll to form
    document.getElementById('feedback').scrollIntoView({ behavior: 'smooth' });
}

// Handle Feedback Update
function handleFeedbackUpdate() {
    // Get form values
    const name = document.getElementById('customerName').value.trim();
    const email = document.getElementById('customerEmail').value.trim();
    const age = parseInt(document.getElementById('customerAge').value);
    const flavor = document.getElementById('favoriteFlavor').value;
    const rating = document.querySelector('input[name="rating"]:checked')?.value;
    const message = document.getElementById('customerMessage').value.trim();
    
    // Validation
    if (!validateForm(name, email, age, flavor, rating, message)) {
        return;
    }
    
    // Get feedback list and update
    let feedbackList = getFeedbackList();
    feedbackList[editIndex] = {
        ...feedbackList[editIndex],
        name,
        email,
        age,
        flavor,
        rating,
        message
    };
    
    // Save updated list
    localStorage.setItem(STORAGE_KEY, JSON.stringify(feedbackList));
    
    // Show success message
    showAlert('Feedback updated successfully!', 'success');
    
    // Reset and display
    cancelEdit();
    displayFeedback();
}

// Cancel Edit Mode
function cancelEdit() {
    editMode = false;
    editIndex = -1;
    
    document.getElementById('feedbackForm').reset();
    document.getElementById('submitBtn').style.display = 'block';
    document.getElementById('updateBtn').style.display = 'none';
    document.getElementById('cancelEditBtn').style.display = 'none';
}

// Delete Feedback
function deleteFeedback(index) {
    if (!confirm('Are you sure you want to delete this feedback?')) {
        return;
    }
    
    let feedbackList = getFeedbackList();
    feedbackList.splice(index, 1);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(feedbackList));
    
    showAlert('Feedback deleted successfully.', 'info');
    displayFeedback();
}

// Clear All Data
function clearAllData() {
    if (!confirm('Are you sure you want to delete ALL feedback? This cannot be undone!')) {
        return;
    }
    
    localStorage.removeItem(STORAGE_KEY);
    showAlert('All feedback data has been cleared.', 'warning');
    displayFeedback();
}

// Export Data as JSON
function exportData() {
    const feedbackList = getFeedbackList();
    
    if (feedbackList.length === 0) {
        showAlert('No data to export.', 'warning');
        return;
    }
    
    const dataStr = JSON.stringify(feedbackList, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `meowsubites_feedback_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    showAlert('Data exported successfully!', 'success');
}

// Show Alert Message
function showAlert(message, type) {
    const alertContainer = document.getElementById('alertContainer');
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    alertContainer.appendChild(alert);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        alert.remove();
    }, 5000);
}

// Show Contact Alert Message
function showContactAlert(message, type) {
    const alertContainer = document.getElementById('contactAlertContainer');
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    alertContainer.appendChild(alert);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        alert.remove();
    }, 5000);
}

// Handle Contact Form Submission
async function handleContactSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const message = document.getElementById('contactMessage').value.trim();
    
    // Basic validation
    if (!name || !email || !message) {
        showContactAlert('Please fill in all fields.', 'danger');
        return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showContactAlert('Please enter a valid email address.', 'danger');
        return;
    }
    
    try {
        const response = await fetch('/api/send-message', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, message })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showContactAlert(data.message, 'success');
            document.getElementById('contactForm').reset();
        } else {
            showContactAlert(data.message, 'danger');
        }
    } catch (error) {
        console.error('Error sending message:', error);
        showContactAlert('Failed to send message. Please try again later.', 'danger');
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Navigation Active State
function setupNavigation() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    // Function to update active nav link
    function updateActiveNav() {
        let currentSection = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            if (window.pageYOffset >= sectionTop - 100) {
                currentSection = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    }

    // Update on scroll
    window.addEventListener('scroll', updateActiveNav);
    
    // Update on click
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Initial update
    updateActiveNav();
}