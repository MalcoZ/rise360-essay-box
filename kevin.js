
const style = document.createElement('style');
style.innerHTML = `
  body, textarea, label, button {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif !important;
  }
`;
document.head.appendChild(style);

// Dynamic Essay Box with SCORM 2004 Reporting for Articulate Reach
// Survey Compilation Version - All essays report together

    console.log("Dynamic Essay Box with Survey Compilation loaded");

(function() {
    console.log('Rise Essay Box Script - Starting with survey compilation support...');
    
    // Global SCORM API reference
    let scormAPI = null;
    
    // Track all essay instances for bulk operations
    const essayInstances = new Map();
    
    // Track if we've already submitted to SCORM
    let surveysSubmitted = false;
    
    // Find SCORM API function
    function findSCORMAPI() {
        let win = window;
        for(let i = 0; i < 10; i++) {
            if (win.API_1484_11) return win.API_1484_11;
            if (win.API) return win.API;
            if (win === win.parent) break;
            win = win.parent;
        }
        return null;
    }
    
    // Initialize SCORM API
    scormAPI = findSCORMAPI();
    if (scormAPI) {
        console.log('SCORM API found');
    } else {
        console.log('Warning: SCORM API not found - responses will be saved locally only');
    }
    
    // Utility functions
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    function parseAttributes(str) {
        const attrs = {};
        if (!str) return attrs;
        
        // More robust regex to handle various quote types and spacing
        const regex = /(\w+)\s*=\s*["']([^"']+)["']/g;
        let match;
        
        while ((match = regex.exec(str)) !== null) {
            attrs[match[1]] = match[2];
        }
        
        return attrs;
    }
    
    // Create the essay HTML - completely button-free
    function createEssayHTML(id, config) {
        const label = config.label || 'Please share your thoughts:';
        const placeholder = config.placeholder || 'Type your response here...';
        
        return `
            <div id="essay-container-${id}" class="reach-essay-box" 
                 style="border: 1px solid #d1d5db; padding: 20px; background: #f9fafb; 
                        border-radius: 8px; margin: 20px 0; box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                
                <label for="essay-input-${id}" style="display: block; color: #111827; 
                       font-size: 16px; font-weight: 600; margin-bottom: 12px;
                       font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                    ${escapeHtml(label)}
                </label>
                
                <textarea 
                    id="essay-input-${id}"
                    data-essay-id="${id}"
                    style="width: 100%; height: 150px; padding: 12px; 
                           border: 1px solid #d1d5db; border-radius: 6px; 
                           font-size: 14px; resize: vertical; background: white;
                           font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                           transition: border-color 0.3s;"
                    placeholder="${escapeHtml(placeholder)}"></textarea>
                
                <div style="display: flex; justify-content: flex-end; 
                            align-items: center; margin-top: 10px; min-height: 20px;">
                    <span id="essay-status-${id}" style="color: #6b7280; font-size: 14px;
                          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;"></span>
                </div>
            </div>
        `;
    }
    
    // Create submit all button HTML with better vertical centering
    function createSubmitAllHTML() {
        return `
            <div id="essay-submit-container" class="reach-essay-submit" 
                 style="border: 1px solid #d1d5db; padding: 40px 20px; background: #f9fafb; 
                        border-radius: 8px; margin: 30px 0; box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                        text-align: center; display: flex; flex-direction: column; 
                        align-items: center; justify-content: center; gap: 15px; min-height: 150px;">
                
                <button 
                    id="essay-submit-all"
                    type="button"
                    onclick="window.submitAllEssaysToSCORM()"
                    style="background: #4b5563; color: white; 
                           padding: 14px 32px; cursor: pointer; border: none; 
                           border-radius: 6px; font-size: 18px; font-weight: 600;
                           font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                           transition: background 0.3s;
                           box-shadow: 0 1px 3px rgba(0,0,0,0.2);">
                    Submit All Responses
                </button>
                
                <button 
                    id="essay-download-pdf"
                    type="button"
                    onclick="window.downloadEssaysPDF()"
                    style="background: #4b5563; color: white; 
                           padding: 14px 32px; cursor: pointer; border: none; 
                           border-radius: 6px; font-size: 18px; font-weight: 600; display: none;
                           font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                           transition: background 0.3s;
                           box-shadow: 0 1px 3px rgba(0,0,0,0.2);">
                    Download Responses as PDF
                </button>
            </div>
        `;
    }
    
    // Generate PDF of essay responses
    window.downloadEssaysPDF = function() {
        try {
            // Try to get course title from various sources
            let courseTitle = 'Essay Responses';
            
            // Try SCORM data first
            if (scormAPI) {
                try {
                    const scormTitle = scormAPI.GetValue('cmi.core.lesson_title') || 
                                      scormAPI.GetValue('cmi.lesson_title') ||
                                      scormAPI.GetValue('cmi.completion_status.lesson_title');
                    if (scormTitle) courseTitle = scormTitle;
                } catch(e) {}
            }
            
            // Try document title
            if (courseTitle === 'Essay Responses' && document.title) {
                // Clean up common Rise title patterns (including lesson numbers)
                const docTitle = document.title
                    .replace(/^\d+\s*-\s*/, '') // Remove leading numbers like "2 - "
                    .replace(/^Lesson\s+\d+\s*[-:]\s*/i, '') // Remove "Lesson X - " or "Lesson X: "
                    .replace(/^Section\s+\d+\s*[-:]\s*/i, '') // Remove "Section X - " or "Section X: "
                    .replace(/^Module\s+\d+\s*[-:]\s*/i, '') // Remove "Module X - " or "Module X: "
                    .replace(/^Unit\s+\d+\s*[-:]\s*/i, '') // Remove "Unit X - " or "Unit X: "
                    .replace(' - Rise 360', '')
                    .replace(' | Rise', '')
                    .replace(' - Articulate', '')
                    .trim();
                if (docTitle && docTitle !== 'Rise') {
                    courseTitle = docTitle;
                }
            }
            
            // Try meta tags
            if (courseTitle === 'Essay Responses') {
                const ogTitle = document.querySelector('meta[property="og:title"]');
                if (ogTitle && ogTitle.content) {
                    courseTitle = ogTitle.content;
                }
            }
            
            // Collect all essay responses
            const responses = [];
            essayInstances.forEach((essay, id) => {
                const textarea = document.getElementById(`essay-input-${id}`);
                let responseText = '';
                
                if (textarea) {
                    responseText = textarea.value.trim();
                } else if (window.EssayResponsesCache && window.EssayResponsesCache[id]) {
                    responseText = window.EssayResponsesCache[id].text || '';
                } else if (essay.currentText) {
                    responseText = essay.currentText;
                }
                
                if (responseText) {
                    responses.push({
                        question: essay.config.label || 'Essay Question',
                        response: responseText
                    });
                }
            });
            
            if (responses.length === 0) {
                alert('No responses to download');
                return;
            }
            
            // Create PDF content as HTML
            const date = new Date().toLocaleDateString();
            const time = new Date().toLocaleTimeString();
            
            let htmlContent = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <title>${courseTitle}</title>
                    <style>
                        body { 
                            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; 
                            line-height: 1.6; 
                            max-width: 800px; 
                            margin: 0 auto; 
                            padding: 40px;
                        }
                        h1 { 
                            color: #333; 
                            border-bottom: 2px solid #4b5563; 
                            padding-bottom: 10px;
                            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                        }
                        .meta { 
                            color: #666; 
                            font-size: 14px; 
                            margin-bottom: 30px;
                            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                        }
                        .essay { 
                            margin-bottom: 30px; 
                            padding: 20px; 
                            background: #f9fafb; 
                            border-left: 3px solid #4b5563;
                            page-break-inside: avoid;
                            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                        }
                        .question { 
                            font-weight: bold; 
                            color: #111827; 
                            margin-bottom: 10px;
                            font-size: 16px;
                            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                        }
                        .response { 
                            color: #374151; 
                            white-space: pre-wrap;
                            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                        }
                        @media print {
                            .essay {
                                page-break-inside: avoid;
                            }
                        }
                    </style>
                </head>
                <body>
                    <h1 style="color: #333; border-bottom: 2px solid #4b5563; 
                               padding-bottom: 10px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">${courseTitle}</h1>
                    <div class="meta" style="color: #666; font-size: 14px; margin-bottom: 30px; 
                                            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">Generated on ${date} at ${time}</div>
            `;
            
            responses.forEach((essay, index) => {
                htmlContent += `
                    <div class="essay">
                        <div class="question">${index + 1}. ${essay.question}</div>
                        <div class="response">${essay.response}</div>
                    </div>
                `;
            });
            
            htmlContent += '</body></html>';
            
            // Open in new window for printing/saving
            const printWindow = window.open('', '_blank');
            printWindow.document.write(htmlContent);
            printWindow.document.close();
            
            // Trigger print dialog (user can save as PDF)
            setTimeout(() => {
                printWindow.print();
            }, 250);
            
        } catch(e) {
            console.error('PDF generation error:', e);
            alert('Unable to generate PDF. Please try copying your responses manually.');
        }
    };
    
    // Submit all essays to SCORM as a survey
    window.submitAllEssaysToSCORM = function() {
        const resultDiv = document.getElementById('submit-result');
        const submitBtn = document.getElementById('essay-submit-all');
        
        try {
            // Debug: Show what's in our Map
            console.log('Essays in Map:', Array.from(essayInstances.keys()));
            
            // First, scan the DOM directly for ALL essay textareas (don't rely only on the Map)
            // Try multiple selectors in case Rise uses different structures
            let allTextareas = document.querySelectorAll('[id^="essay-input-"]');
            console.log(`Found ${allTextareas.length} essay textareas with primary selector`);
            
            // Also try to find textareas by class or data attribute
            const textareasByClass = document.querySelectorAll('textarea[data-essay-id]');
            console.log(`Found ${textareasByClass.length} essay textareas with data-essay-id`);
            
            // Check iframes if Rise is using them
            const iframes = document.querySelectorAll('iframe');
            iframes.forEach((iframe, idx) => {
                try {
                    const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
                    const iframeTextareas = iframeDoc.querySelectorAll('[id^="essay-input-"]');
                    console.log(`Found ${iframeTextareas.length} essay textareas in iframe ${idx}`);
                } catch(e) {
                    console.log(`Cannot access iframe ${idx}:`, e.message);
                }
            });
            
            // Combine both approaches: use Map AND DOM scan
            const allResponses = [];
            const filledResponses = [];
            const processedIds = new Set();
            
            // First, process everything in our Map (including cached responses)
            essayInstances.forEach((essay, id) => {
                if (processedIds.has(id)) return;
                
                const textarea = document.getElementById(`essay-input-${id}`);
                let responseText = '';
                
                // Try to get text from textarea first, then from cache
                if (textarea) {
                    responseText = textarea.value.trim();
                } else {
                    // Textarea not in DOM, check our caches
                    console.warn(`Essay ${id} textarea not in DOM, checking caches...`);
                    
                    // Check the response cache first
                    if (window.EssayResponsesCache && window.EssayResponsesCache[id]) {
                        responseText = window.EssayResponsesCache[id].text || '';
                        console.log(`Found cached response for ${id}: "${responseText.substring(0, 50)}..."`);
                    } else if (essay.currentText) {
                        responseText = essay.currentText;
                        console.log(`Using stored text for ${id}: "${responseText.substring(0, 50)}..."`);
                    }
                }

                const responseData = {
                    id: id,
                    questionId: essay.config.questionid || `Essay_${id}`,
                    question: essay.config.label || 'Essay Question',
                    response: responseText,
                    startTime: essay.startTime,
                    source: textarea ? 'map+dom' : 'map+cache'
                };
                
                allResponses.push(responseData);
                processedIds.add(id);
                
                if (responseData.response) {
                    filledResponses.push(responseData);
                    console.log(`From ${responseData.source} - Essay ${responseData.questionId}: "${responseData.question}" = "${responseData.response.substring(0, 50)}..."`);
                }
            });
            
            // Then, process any textareas found in DOM that weren't in the Map
            allTextareas.forEach(textarea => {
                const id = textarea.getAttribute('data-essay-id') || textarea.id.replace('essay-input-', '');
                
                if (processedIds.has(id)) return; // Already processed
                
                // Get the label from the DOM
                const container = textarea.closest('.reach-essay-box');
                const label = container ? container.querySelector('label') : null;
                const labelText = label ? label.textContent.trim() : 'Essay Question';
                
                const responseData = {
                    id: id,
                    questionId: `Essay_${id}`,
                    question: labelText,
                    response: textarea.value.trim(),
                    startTime: Date.now(),
                    source: 'dom-only'
                };
                
                allResponses.push(responseData);
                processedIds.add(id);
                
                if (responseData.response) {
                    filledResponses.push(responseData);
                    console.log(`From DOM scan - Essay ${responseData.questionId}: "${responseData.question}" = "${responseData.response.substring(0, 50)}..."`);
                }
            });
            
            console.log(`Collected ${allResponses.length} total essays, ${filledResponses.length} with responses`);
            console.log('All responses:', allResponses.map(r => ({id: r.id, question: r.question, hasText: !!r.response, source: r.source})));
            
            // Remove preview display code
            
            if (!scormAPI) {
                if (resultDiv) {
                    resultDiv.innerHTML = `
                        <div style="background: #fef3c7; border: 1px solid #fcd34d; 
                                    padding: 12px; border-radius: 4px; color: #92400e;
                                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                            Not connected to LMS. ${filledResponses.length} response(s) saved locally only.
                        </div>
                    `;
                }
                
                // Save to local storage
                localStorage.setItem('essay_responses', JSON.stringify(filledResponses));
                localStorage.setItem('essay_submitted', 'true');
                localStorage.setItem('essay_submit_time', new Date().toISOString());
                
                console.log('Saved to localStorage:', filledResponses);
                return { success: false, count: filledResponses.length };
            }
            
            if (surveysSubmitted) {
                if (resultDiv) {
                    resultDiv.innerHTML = `
                        <div style="background: #fef3c7; border: 1px solid #fcd34d; 
                                    padding: 12px; border-radius: 4px; color: #92400e;
                                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                            Responses have already been submitted.
                        </div>
                    `;
                }
                return { success: false, count: 0 };
            }
            
            if (filledResponses.length === 0) {
                if (resultDiv) {
                    resultDiv.innerHTML = `
                        <div style="background: #fef2f2; border: 1px solid #fecaca; 
                                    padding: 12px; border-radius: 4px; color: #991b1b;
                                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                            No responses to submit. Please complete at least one essay.
                        </div>
                    `;
                }
                return { success: false, count: 0 };
            }
            
            // Update button to show processing
            if (submitBtn) {
                submitBtn.textContent = 'Submitting...';
                submitBtn.disabled = true;
                submitBtn.style.opacity = '0.7';
            }
            
            // Get the starting interaction count
            const startIndex = parseInt(scormAPI.GetValue("cmi.interactions._count") || "0");
            
            // Submit each filled response to SCORM
            const now = new Date();
            const offset = -now.getTimezoneOffset();
            const offsetHours = Math.floor(Math.abs(offset) / 60);
            const offsetSign = offset >= 0 ? '+' : '-';
            const offsetString = `${offsetSign}${String(offsetHours).padStart(2, '0')}:00`;
            const timestamp = now.toISOString().slice(0, -1) + offsetString;
            
            filledResponses.forEach((essay, idx) => {
                const index = startIndex + idx;
                
                // Calculate time spent
                const timeSpent = essay.startTime ? 
                    ((Date.now() - essay.startTime) / 1000).toFixed(2) : "0";
                const latency = `PT${timeSpent}S`;
                
                console.log(`Setting interaction ${index}: ${essay.questionId} - "${essay.response.substring(0, 50)}..."`);
                
                // Set interaction data in Storyline format for survey
                scormAPI.SetValue(`cmi.interactions.${index}.id`, essay.questionId);
                scormAPI.SetValue(`cmi.interactions.${index}.type`, "fill-in");
                scormAPI.SetValue(`cmi.interactions.${index}.timestamp`, timestamp);
                scormAPI.SetValue(`cmi.interactions.${index}.description`, essay.question);
                scormAPI.SetValue(`cmi.interactions.${index}.learner_response`, essay.response);
                scormAPI.SetValue(`cmi.interactions.${index}.result`, "neutral");
                scormAPI.SetValue(`cmi.interactions.${index}.latency`, latency);
            });
            
            // Set completion status
            // scormAPI.SetValue("cmi.completion_status", "completed");
            // scormAPI.SetValue("cmi.success_status", "passed");
            
            // Commit the data
            const commitResult = scormAPI.Commit("");
            
            if (commitResult === "true") {
                surveysSubmitted = true;
                
                if (submitBtn) {
                    submitBtn.textContent = 'Submitted';
                    submitBtn.style.background = '#6b7280';
                    submitBtn.disabled = true;
                    
                    // Show download button
                    const downloadBtn = document.getElementById('essay-download-pdf');
                    if (downloadBtn) {
                        downloadBtn.style.display = 'inline-block';
                    }
                }
                
                // Mark all individual essays as submitted
                essayInstances.forEach((essay, id) => {
                    const status = document.getElementById(`essay-status-${id}`);
                    if (status) {
                        status.textContent = 'Submitted';
                        status.style.color = '#059669';
                    }
                });
                
                console.log(`Submitted ${filledResponses.length} essay responses to SCORM`);
                return { success: true, count: filledResponses.length };
                
            } else {
                throw new Error('SCORM commit failed');
            }
            
        } catch(e) {
            console.error('SCORM submission error:', e);
            
            if (submitBtn) {
                submitBtn.textContent = 'Submit All Responses';
                submitBtn.disabled = false;
                submitBtn.style.opacity = '1';
            }
            
            if (resultDiv) {
                resultDiv.innerHTML = `
                    <div style="background: #fef2f2; border: 1px solid #fecaca; 
                                padding: 12px; border-radius: 4px; color: #991b1b;
                                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                        <strong>Submission failed:</strong> ${e.message}
                    </div>
                `;
            }
            
            return { success: false, count: 0 };
        }
    };
    
    // Attach event handlers to essay box - NO BUTTONS
    function attachHandlers(id, config) {
        const textarea = document.getElementById(`essay-input-${id}`);
        const status = document.getElementById(`essay-status-${id}`);
        
        if (!textarea) return;
        
        // ALWAYS add/update the essay instance in the Map
        essayInstances.set(id, {
            startTime: essayInstances.has(id) ? essayInstances.get(id).startTime : Date.now(),
            config: config,
            currentText: '' // Track current text
        });

        console.log(`Essay instance registered: ${id} - "${config.label}"`);
        
        // CRITICAL: Auto-cache responses as they're typed (in case DOM element is removed)
        textarea.addEventListener('input', () => {
            // Update in-memory cache
            const essay = essayInstances.get(id);
            if (essay) {
                essay.currentText = textarea.value; // Store current text in Map
            }
            
            // Also update persistent cache
            window.EssayResponsesCache = window.EssayResponsesCache || {};
            window.EssayResponsesCache[id] = {
                text: textarea.value,
                question: config.label,
                questionId: config.questionid || `Essay_${id}`,
                timestamp: Date.now()
            };
            
            // Show auto-save status
            if (status && textarea.value.trim()) {
                status.textContent = 'Auto-saved';
                status.style.color = '#059669';
                clearTimeout(status.timeout);
                status.timeout = setTimeout(() => {
                    status.textContent = '';
                }, 2000);
            }
        });
        
        textarea.addEventListener('focus', () => {
            textarea.style.borderColor = '#6b7280';
        });
        
        textarea.addEventListener('blur', () => {
            textarea.style.borderColor = '#d1d5db';
            
            // Auto-save to cache on blur
            const text = textarea.value.trim();
            if (text) {
                window.EssayResponsesCache = window.EssayResponsesCache || {};
                window.EssayResponsesCache[id] = {
                    text: text,
                    question: config.label,
                    questionId: config.questionid || `Essay_${id}`,
                    timestamp: Date.now()
                };

                const essay = essayInstances.get(id);
                if (essay) {
                    essay.currentText = text;
                }
				
				localStorage.setItem('essayInstance', JSON.stringify(window.EssayResponsesCache));
            }
        });
        
		if (!window.EssayResponsesCache && localStorage.getItem('essayInstance'))
		{
			window.EssayResponsesCache = JSON.parse(localStorage.getItem('essayInstance'));
		}
		
        // Load any previously saved content from cache
        if (window.EssayResponsesCache && window.EssayResponsesCache[id]) {
            textarea.value = window.EssayResponsesCache[id].text;
            const essay = essayInstances.get(id);
            if (essay) {
                essay.currentText = window.EssayResponsesCache[id].text;
            }
            if (status) {
                status.textContent = 'Restored';
                status.style.color = '#6b7280';
                setTimeout(() => {
                    status.textContent = '';
                }, 2000);
            }
        }
    }
    
    // Scan for shortcodes and replace them
    function scanForShortcodes(root = document) {
        // Match [essay] and [essay_submit] shortcodes
        const ESSAY_REGEX = /\[essay(?:\s+([^\]]+))?\]/gi;
        const SUBMIT_REGEX = /\[essay_submit\]/gi;
        
        // Find all text nodes that might contain shortcodes
        const walker = document.createTreeWalker(
            root,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode: function(node) {
                    if (node.parentElement && 
                        node.parentElement.closest('[data-essay-processed="true"]')) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    return (/\[essay/i.test(node.textContent)) ? 
                        NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
                }
            }
        );
        
        const nodesToReplace = [];
        let node;
        while (node = walker.nextNode()) {
            nodesToReplace.push(node);
        }
        
        let replacedCount = 0;
        
        nodesToReplace.forEach(textNode => {
            const parent = textNode.parentElement;
            if (!parent) return;
            
            const text = textNode.textContent;
            
            // Check for submit button shortcode
            if (SUBMIT_REGEX.test(text)) {
                const container = document.createElement('div');
                container.setAttribute('data-essay-processed', 'true');
                container.innerHTML = createSubmitAllHTML();
                parent.replaceChild(container, textNode);
                replacedCount++;
                console.log('Essay submit button created');
                return;
            }
            
            // Check for essay shortcodes
            const matches = [...text.matchAll(ESSAY_REGEX)];
            
            if (matches.length === 0) return;
            
            // For each match, create an essay box
            matches.forEach((match, idx) => {
                const fullMatch = match[0];
                const attributeString = match[1] || '';
                
                // Parse attributes
                const attrs = parseAttributes(attributeString);
                
                // Generate unique ID if not provided
                const id = attrs.id;
                
                // Configuration from attributes
                const config = {
                    label: attrs.label || attrs.question || 'Please share your thoughts:',
                    placeholder: attrs.placeholder || 'Type your response here...',
                    questionid: attrs.questionid
                };
                
                // Create container
                const container = document.createElement('div');
                container.setAttribute('data-essay-processed', 'true');
                container.innerHTML = createEssayHTML(id, config);
                
                // Replace the text node with the container
                if (idx === 0) {
                    parent.replaceChild(container, textNode);
                } else {
                    parent.appendChild(container);
                }
                
                // Attach handlers after a brief delay to ensure DOM is ready
                setTimeout(() => attachHandlers(id, config), 10);
                
                replacedCount++;
                console.log(`Essay box created with ID: ${id}`);
            });
        });
        
        if (replacedCount > 0) {
            console.log(`Replaced ${replacedCount} shortcode(s)`);
        }
        
        return replacedCount;
    }
    
    // Get all essay responses (for debugging/reporting)
    window.getAllEssayResponses = function() {
        const responses = {};
        
        // First check the Map
        console.log('Essays tracked in Map:', essayInstances.size);
        essayInstances.forEach((essay, id) => {
            responses[id] = {
                text: 'Not found in DOM',
                question: essay.config.label,
                inMap: true,
                inDOM: false
            };
        });
        
        // Scan DOM directly for all essay textareas
        const allTextareas = document.querySelectorAll('[id^="essay-input-"]');
        console.log('Essay textareas found in DOM:', allTextareas.length);
        
        allTextareas.forEach(textarea => {
            const id = textarea.getAttribute('data-essay-id') || textarea.id.replace('essay-input-', '');
            const container = textarea.closest('.reach-essay-box');
            const label = container ? container.querySelector('label') : null;
            const labelText = label ? label.textContent.trim() : 'Essay Question';
            
            if (responses[id]) {
                // Update existing entry
                responses[id].text = textarea.value;
                responses[id].inDOM = true;
            } else {
                // Add new entry
                responses[id] = {
                    text: textarea.value,
                    question: labelText,
                    inMap: false,
                    inDOM: true
                };
            }
        });
        
        // Debug visibility
        document.querySelectorAll('.reach-essay-box').forEach((box, idx) => {
            const rect = box.getBoundingClientRect();
            const isVisible = rect.width > 0 && rect.height > 0;
            console.log(`Essay box ${idx}: visible=${isVisible}, position:`, rect);
        });
        
        console.log('All essay responses:', responses);
        return responses;
    };
    
    // Debug function to force-find all essays
    window.debugFindAllEssays = function() {
        console.log('=== ESSAY DEBUG SCAN ===');
        
        // Check main document
        const mainTextareas = document.querySelectorAll('[id^="essay-input-"]');
        console.log(`Main document: ${mainTextareas.length} textareas`);
        mainTextareas.forEach(ta => {
            console.log(`  - ${ta.id}: value="${ta.value.substring(0, 30)}..."`);
        });
        
        // Check all divs that might contain essays
        const essayContainers = document.querySelectorAll('.reach-essay-box');
        console.log(`Essay containers: ${essayContainers.length}`);
        
        // Check Rise's content containers
        const riseContainers = document.querySelectorAll('[class*="block-list"], [class*="blocks-list"], [class*="lesson-content"]');
        console.log(`Rise containers: ${riseContainers.length}`);
        riseContainers.forEach(container => {
            const essays = container.querySelectorAll('[id^="essay-input-"]');
            if (essays.length > 0) {
                console.log(`  Found ${essays.length} essays in Rise container`);
            }
        });
        
        // Check iframes
        const iframes = document.querySelectorAll('iframe');
        console.log(`Iframes: ${iframes.length}`);
        
        // Check shadow DOM if any
        document.querySelectorAll('*').forEach(el => {
            if (el.shadowRoot) {
                const shadowEssays = el.shadowRoot.querySelectorAll('[id^="essay-input-"]');
                if (shadowEssays.length > 0) {
                    console.log(`  Found ${shadowEssays.length} essays in shadow DOM`);
                }
            }
        });
        
        console.log('=== END DEBUG SCAN ===');
    };
    
    // Initialize the scanner
    function initialize() {
        console.log('Initializing essay scanner...');
        
        // Initial scan
        scanForShortcodes(document.body);
        
        // Watch for dynamic content
        const observer = new MutationObserver((mutations) => {
            let shouldScan = false;
            
            for (const mutation of mutations) {
                if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                    // Check if any added nodes might contain shortcodes
                    for (const node of mutation.addedNodes) {
                        if (node.nodeType === Node.ELEMENT_NODE || node.nodeType === Node.TEXT_NODE) {
                            const text = node.textContent || '';
                            if (/\[essay/i.test(text)) {
                                shouldScan = true;
                                break;
                            }
                        }
                    }
                }
                if (shouldScan) break;
            }
            
            if (shouldScan) {
                // Debounce the scan
                clearTimeout(initialize.scanTimeout);
                initialize.scanTimeout = setTimeout(() => {
                    scanForShortcodes(document.body);
                }, 100);
            }
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
        
        console.log('Essay scanner initialized and watching for changes');
    }
    
    // Auto-submit on course completion (optional)
    window.addEventListener('beforeunload', function(e) {
        if (!surveysSubmitted && scormAPI) {
            const essayCount = Array.from(essayInstances.keys()).filter(id => {
                const textarea = document.getElementById(`essay-input-${id}`);
                return textarea && textarea.value.trim();
            }).length;
            
            if (essayCount > 0) {
                // Note: Most browsers will show a generic message
                e.preventDefault();
                e.returnValue = 'You have unsaved essay responses. Submit them before leaving?';
            }
        }
    });
    
    // Start when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    } else {
        initialize();
    }
    
    // Expose manual trigger for debugging
    window.forceEssayScan = () => scanForShortcodes(document.body);
    
    // Log instructions
    console.log(`
Essay Box with Survey Compilation Instructions:

ESSAY BOXES:
Use: [essay] or [essay id="q1" label="Your question here"]
Attributes:
  - id: Unique identifier (auto-generated if not provided)
  - label/question: The prompt text
  - placeholder: Placeholder text for textarea
  - questionid: SCORM question ID for reporting

Responses auto-save as you type.

SUBMIT BUTTON (REQUIRED):
Add this at the end of your course: [essay_submit]
This creates a button that submits ALL essay responses as a single survey.

Example Setup:
  Page 1: [essay label="What are your initial thoughts?"]
  Page 2: [essay label="How will you apply this?"]
  Page 3: [essay label="Final reflections?"]
  Last Page: [essay_submit]

The submit button will compile all responses into one survey report in Reach.

Debug commands:
- window.forceEssayScan() - Manually scan for shortcodes
- window.submitAllEssaysToSCORM() - Manually submit all responses
- window.getAllEssayResponses() - Get all current responses
- window.downloadEssaysPDF() - Download responses as PDF
    `);
    
})();



window.addEventListener('DOMContentLoaded', () => {
  if (window.EssayResponsesCache) {
    Object.keys(window.EssayResponsesCache).forEach(id => {
      const cached = window.EssayResponsesCache[id];
      const textarea = document.getElementById(`essay-input-${id}`);
      if (textarea) textarea.value = cached.text;
    });
  }
});


window.onafterprint = () => {
  const downloadBtn = document.getElementById('essay-download-pdf');
  if (downloadBtn) downloadBtn.style.display = 'inline-block';
};
