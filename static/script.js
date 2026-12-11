document.addEventListener('DOMContentLoaded', () => {
    document.addEventListener('click', (event) => {
        if (event.target && event.target.classList.contains('btn-download-csv')) {
            const rawText = event.target.getAttribute('data-csv-text');
            
            if (rawText) {
                // 1. Strip any markdown code blocks if present
                let text = rawText.replace(/```(?:csv)?/gi, '').trim();

                // 2. Split into individual lines
                const lines = text.split('\n');

                // 3. Find the exact index where the Blooket header starts
                const headerIndex = lines.findIndex(line => line.trim().startsWith('Question,Answer 1'));

                if (headerIndex !== -1) {
                    // Keep only lines starting from the header down, filtering out empty lines 
                    // and any trailing conversational sentences (which lack commas)
                    const validCsvLines = [];
                    for (let i = headerIndex; i < lines.length; i++) {
                        const line = lines[i].trim();
                        if (!line) continue; // Skip empty lines
                        // Stop if we hit a conversational closing sentence (no commas or fewer than 6 commas)
                        if ((line.match(/,/g) || []).length < 6) break;
                        validCsvLines.push(line);
                    }
                    text = validCsvLines.join('\n');
                }

                // 4. Create a Blob and trigger the browser download
                const blob = new Blob([text], { type: 'text/csv;charset=utf-8;' });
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