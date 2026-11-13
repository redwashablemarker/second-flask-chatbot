document.addEventListener('DOMContentLoaded', () => {
    // 1. Listen for clicks on any download button in the chat
    document.addEventListener('click', (event) => {
        if (event.target && event.target.classList.contains('btn-download-csv')) {
            const rawText = event.target.getAttribute('data-csv-text');
            
            if (rawText) {
                // Strip out markdown code blocks (```csv or ```) using regex
                const cleanedText = rawText.replace(/^```(?:csv)?\s*([\s\S]*?)\s*```$/gm, '$1').trim();

                // Create a Blob and trigger the browser download
                const blob = new Blob([cleanedText], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);

                const link = document.createElement('a');
                link.setAttribute('href', url);
                link.setAttribute('download', 'studykit_blooket.csv');
                document.body.appendChild(link);
                
                link.click();
                document.body.removeChild(link);
            }
        }
    });
});

// 2. Handle rendering messages and attaching the Blooket download button
function appendMessage(role, content) {
    const messagesContainer = document.getElementById('messages');
    if (!messagesContainer) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    messageDiv.textContent = content;

    // If the message is from the assistant and looks like a Blooket CSV export:
    if (role === 'assistant' && (content.includes("Question,Answer 1") || content.includes("Time Limit"))) {
        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'btn-download-csv';
        downloadBtn.textContent = '📥 Download Blooket CSV';
        
        // Store the raw text right on the button so script.js can grab it
        downloadBtn.setAttribute('data-csv-text', content);
        
        // Style spacing so it sits nicely under the message
        downloadBtn.style.display = 'block';
        downloadBtn.style.marginTop = '10px';

        messageDiv.appendChild(downloadBtn);
    }

    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}