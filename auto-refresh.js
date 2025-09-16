// Auto-refresh functionality for project GridViews
let refreshInterval;

function startAutoRefresh() {
    // Clear any existing interval
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }
    
    // Set up auto-refresh every 5 seconds
    refreshInterval = setInterval(function() {
        refreshProjectData();
    }, 5000);
    
    console.log('Auto-refresh started - refreshing every 5 seconds');
}

function stopAutoRefresh() {
    if (refreshInterval) {
        clearInterval(refreshInterval);
        refreshInterval = null;
        console.log('Auto-refresh stopped');
    }
}

function refreshProjectData() {
    console.log('Refreshing project data...');
    
    // Use ASP.NET AJAX PageMethods or make AJAX calls to refresh the GridViews
    // This will trigger a partial postback to refresh the data
    
    // Method 1: Using ASP.NET AJAX (if available)
    if (typeof PageMethods !== 'undefined') {
        PageMethods.RefreshProjectData(onRefreshSuccess, onRefreshError);
    } else {
        // Method 2: Using __doPostBack for partial postback
        __doPostBack('<%= btnRefreshData.UniqueID %>', '');
    }
}

function onRefreshSuccess(result) {
    console.log('Project data refreshed successfully');
    // Update the GridViews with new data
    updateGridViews(result);
}

function onRefreshError(error) {
    console.error('Error refreshing project data:', error);
}

function updateGridViews(data) {
    // Update running projects GridView
    if (data.runningProjects) {
        updateRunningProjectsGrid(data.runningProjects);
    }
    
    // Update completed projects GridView
    if (data.completedProjects) {
        updateCompletedProjectsGrid(data.completedProjects);
    }
}

function updateRunningProjectsGrid(data) {
    const grid = document.getElementById('<%= gvRunning.ClientID %>');
    if (!grid) return;
    
    // Clear existing rows (except header)
    const tbody = grid.querySelector('tbody');
    if (tbody) {
        const rows = tbody.querySelectorAll('tr:not(:first-child)');
        rows.forEach(row => row.remove());
    }
    
    // Add new data rows
    data.forEach(project => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${project.projectsId || ''}</td>
            <td>${project.telFileName || ''}</td>
            <td>${project.priority || ''}</td>
            <td>${project.strCurSendingNo || ''}</td>
            <td>${project.curTotalTels || ''}</td>
            <td>${project.curTotalSended || ''}</td>
            <td>${project.curSuccess || ''}</td>
            <td>${project.curAnswerTels || ''}</td>
            <td>${project.totalSuccess || ''}</td>
            <td>${project.status || ''}</td>
        `;
    });
}

function updateCompletedProjectsGrid(data) {
    const grid = document.getElementById('<%= gvDoneProjects.ClientID %>');
    if (!grid) return;
    
    // Clear existing rows (except header)
    const tbody = grid.querySelector('tbody');
    if (tbody) {
        const rows = tbody.querySelectorAll('tr:not(:first-child)');
        rows.forEach(row => row.remove());
    }
    
    // Add new data rows
    data.forEach(project => {
        const row = tbody.insertRow();
        const startDate = project.startSendDate ? new Date(project.startSendDate).toLocaleDateString('fa-IR') : '';
        const endDate = project.endSendDate ? new Date(project.endSendDate).toLocaleDateString('fa-IR') : '';
        
        row.innerHTML = `
            <td>${project.projectsId || ''}</td>
            <td>${project.prjName || ''}</td>
            <td>${startDate}</td>
            <td>${endDate}</td>
            <td>${project.status || ''}</td>
            <td>${project.totalSuccess || ''}</td>
            <td>${project.totalTelInMainFile || ''}</td>
        `;
    });
}

// Start auto-refresh when page loads
document.addEventListener('DOMContentLoaded', function() {
    startAutoRefresh();
});

// Stop auto-refresh when page is unloaded
window.addEventListener('beforeunload', function() {
    stopAutoRefresh();
});

// Pause auto-refresh when user is interacting with forms
function pauseAutoRefresh() {
    stopAutoRefresh();
    // Resume after 30 seconds of inactivity
    setTimeout(startAutoRefresh, 30000);
}

// Resume auto-refresh when user stops interacting
function resumeAutoRefresh() {
    startAutoRefresh();
}

// Add event listeners for form interactions
document.addEventListener('input', pauseAutoRefresh);
document.addEventListener('change', pauseAutoRefresh);
document.addEventListener('click', function(e) {
    // Don't pause if clicking on refresh-related elements
    if (!e.target.closest('.refresh-controls')) {
        pauseAutoRefresh();
    }
});





