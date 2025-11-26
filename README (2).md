# Rise 360 Essay Box with SCORM Integration

A dynamic essay/survey tool for Articulate Rise 360 courses with SCORM 2004 reporting capabilities. This script allows you to add customizable text input fields (essay boxes) to your Rise courses and compile all responses into a single survey submission.

## Features

- 🎯 **Simple Shortcode Syntax** - Add essay boxes anywhere in your Rise course using `[essay]` tags
- 💾 **Auto-save** - Responses are automatically saved as users type
- 📊 **SCORM Reporting** - Compiles all essay responses into a single survey report for your LMS
- 📄 **PDF Export** - Download all responses as a formatted PDF
- 🎨 **Professional Styling** - Clean, modern UI that matches Rise's design language
- 🔍 **Mutation Observer** - Automatically detects dynamically loaded content

## Installation

### Option 1: Direct Script Tag (Recommended)
Add this to your Rise course's custom code block:

```html
<script src="path/to/kevin.js"></script>
```

### Option 2: Inline Code
Copy the entire contents of `kevin.js` and paste it into a `<script>` tag in your Rise course.

## Usage

### Basic Essay Box

Add an essay box anywhere in your Rise course:

```
[essay]
```

### Customized Essay Box

```
[essay id="intro" label="What are your initial thoughts on this topic?" placeholder="Share your perspective..."]
```

### Available Attributes

- **id**: Unique identifier for the essay (auto-generated if not provided)
- **label** or **question**: The prompt text shown to users
- **placeholder**: Placeholder text in the textarea
- **questionid**: SCORM question identifier for LMS reporting

### Submit Button (Required)

Add this on your final page to enable submission:

```
[essay_submit]
```

## Complete Example

```
Page 1:
[essay id="q1" label="What did you learn from this lesson?"]

Page 2:
[essay id="q2" label="How will you apply this knowledge?"]

Page 3:
[essay id="q3" label="What questions do you still have?"]

Final Page:
[essay_submit]
```

## Features in Detail

### Auto-Save Functionality
- Responses are saved to localStorage as users type
- Data persists across page refreshes
- Visual status indicators show save state

### SCORM Integration
- Compiles all essay responses into a single survey
- Compatible with SCORM 1.2 and SCORM 2004
- Reports to Articulate Reach or any SCORM-compliant LMS

### PDF Export
- Generates a formatted PDF with all responses
- Includes course title and timestamp
- Cleans up Rise title formatting (removes lesson numbers, etc.)

### Developer Functions

Available in the browser console for debugging:

```javascript
// Manually scan for shortcodes
window.forceEssayScan()

// Submit all responses to SCORM
window.submitAllEssaysToSCORM()

// Get all current responses
window.getAllEssayResponses()

// Download responses as PDF
window.downloadEssaysPDF()

// Debug: Find all essays in the DOM
window.debugFindAllEssays()
```

## Browser Compatibility

- ✅ Chrome/Edge (90+)
- ✅ Firefox (88+)
- ✅ Safari (14+)
- ✅ Mobile browsers

## Technical Details

### Dependencies
None! Pure vanilla JavaScript.

### SCORM Support
- SCORM 1.2 (API)
- SCORM 2004 (API_1484_11)

### Storage
- localStorage for client-side persistence
- SCORM data model for LMS reporting

## Troubleshooting

### Essays not appearing?
1. Check browser console for errors
2. Verify shortcode syntax: `[essay]` (not `{essay}` or `<essay>`)
3. Run `window.forceEssayScan()` to manually trigger detection

### SCORM not reporting?
1. Verify your LMS supports SCORM 2004
2. Check console for "SCORM API found" message
3. Ensure course is launched in SCORM mode (not preview)

### Responses not saving?
1. Check if localStorage is enabled
2. Verify you're not in private/incognito mode
3. Check browser console for storage errors

## License

MIT License - Feel free to use and modify for your projects.

## Contributing

Issues and pull requests welcome!

## Author

Created for Articulate Rise 360 courses with SCORM reporting needs.

## Changelog

### Version 1.0
- Initial release
- Survey compilation support
- PDF export functionality
- Auto-save with localStorage
- SCORM 2004 integration
