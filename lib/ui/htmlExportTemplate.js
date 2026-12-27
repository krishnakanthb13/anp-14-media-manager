import { convertBrackets } from "../utils/formatters.js";

/**
 * Builds a standalone dark-mode-capable HTML export embedding the collected JSON data.
 * @param {string} finalResults
 * @returns {string}
 */
export function buildHtmlExport(finalResults) {
  const normalizedData = finalResults.trim()
    ? convertBrackets(finalResults).replace(/<\//g, "<\\/")
    : "[]";
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Amplenote Media Manager</title>
	<style>
		:root {
			--bg: #f4f6f8;
			--text: #1f2937;
			--muted: #6b7280;
			--card-bg: #ffffff;
			--border: #d1d5db;
			--link: #2563eb;
			--link-hover: #1d4ed8;
			--btn-bg: #1f2937;
			--btn-text: #ffffff;
			--btn-hover: #374151;
		}

		body.dark-mode {
			--bg: #181818;
			--text: #f3f4f6;
			--muted: #9ca3af;
			--card-bg: #242424;
			--border: #3f3f46;
			--link: #60a5fa;
			--link-hover: #93c5fd;
			--btn-bg: #e5e7eb;
			--btn-text: #111827;
			--btn-hover: #ffffff;
		}

		body {
			font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
			margin: 0;
			padding: 24px;
			background-color: var(--bg);
			color: var(--text);
			line-height: 1.5;
			transition: background-color 0.25s ease, color 0.25s ease;
		}

		h1 {
			margin: 0 0 16px;
			font-size: 1.6rem;
		}

		button, select {
			font-family: inherit;
			font-size: 0.95rem;
			padding: 6px 12px;
			border-radius: 6px;
			border: 1px solid var(--border);
			margin: 0 12px 16px 4px;
		}

		button {
			background-color: var(--btn-bg);
			color: var(--btn-text);
			border-color: transparent;
			cursor: pointer;
			transition: background-color 0.2s ease, transform 0.15s ease;
		}

		button:hover {
			background-color: var(--btn-hover);
		}

		select {
			background-color: var(--card-bg);
			color: var(--text);
		}

		.note {
			margin-bottom: 16px;
			padding: 16px;
			border-radius: 8px;
			border: 1px solid var(--border);
			background-color: var(--card-bg);
			transition: background-color 0.25s ease, border-color 0.25s ease;
		}

		.note-header {
			margin-bottom: 8px;
		}

		.note-name {
			font-weight: 600;
			font-size: 1.15em;
		}

		.note-uuid, .note-tags {
			font-style: italic;
			font-size: 0.9em;
			color: var(--muted);
			margin-left: 10px;
		}

		.link {
			margin: 4px 0 4px 20px;
			cursor: pointer;
			color: var(--link);
			text-decoration: underline;
			transition: color 0.15s ease;
		}

		.link:hover {
			color: var(--link-hover);
		}
	</style>

</head>
<body>

  <h1>Amplenote Media Manager</h1>
  <button id="toggleDarkMode">Toggle Dark Mode</button>

  <!-- Filters -->
  <label for="linkTypeFilter">Filter by Link Type:</label>
  <select id="linkTypeFilter">
    <option value="">All</option>
  </select>

  <label for="linkFormatFilter">Filter by Link Format:</label>
  <select id="linkFormatFilter">
    <option value="">All</option>
  </select>

  <!-- Notes container -->
  <div id="notesContainer"></div>

  <script>
    // JSON data
	const data = ${normalizedData};

	// Populate filter dropdowns
	function populateFilters() {
	  const linkTypes = [...new Set(data.map(item => item.linkType))];
	  const linkFormats = [...new Set(data.map(item => item.linkFormat))];

      // Sort link formats alphabetically
      linkFormats.sort();

	  const linkTypeFilter = document.getElementById('linkTypeFilter');
	  const linkFormatFilter = document.getElementById('linkFormatFilter');

	  // Clear existing options before populating
	  linkTypeFilter.replaceChildren();
	  linkFormatFilter.replaceChildren();

	  // Add a default option for link types
	  linkTypeFilter.appendChild(new Option('All Link Types', ''));

	  // Add link types to the filter
	  linkTypes.forEach(type => {
		const option = document.createElement('option');
		option.value = type;
		option.textContent = type;
		linkTypeFilter.appendChild(option);
	  });

	  // Add "All" option for link formats
	  linkFormatFilter.appendChild(new Option('All Link Formats', ''));

	  // Add link formats to the filter, but only those with 5 or fewer characters
	  linkFormats.forEach(format => {
		if (format && format.length <= 5) { // Check if format is not null/undefined and the length is <= 5
		  const option = document.createElement('option');
		  option.value = format;
		  option.textContent = format;
		  linkFormatFilter.appendChild(option);
		}
	  });
	}

	// Display notes based on filters
	function displayNotes() {
	  const container = document.getElementById('notesContainer');
	  container.replaceChildren(); // Clear previous notes

	  const selectedLinkType = document.getElementById('linkTypeFilter').value;
	  const selectedLinkFormat = document.getElementById('linkFormatFilter').value;

	  // Filter data based on selected linkType and linkFormat
	  const filteredData = data.filter(item => {
		return (!selectedLinkType || item.linkType === selectedLinkType) &&
			   (!selectedLinkFormat || item.linkFormat === selectedLinkFormat);
	  });

	  // Group notes by noteUUID
		const notesMap = {};
		filteredData.forEach(item => {
		if (!notesMap[item.noteUUID]) {
		  notesMap[item.noteUUID] = {
			noteName: item.noteName,
			noteUUID: item.noteUUID,
			noteTags: Array.isArray(item.noteTags) ? item.noteTags : [],
			links: []
		  };
		}
		notesMap[item.noteUUID].links.push({
		  linkName: item.linkName,
		  linkURL: item.linkURL,
		  linkFormat: item.linkFormat
		});
	  });

	  // Display notes
	  Object.values(notesMap).forEach(note => {
		const noteDiv = document.createElement('div');
		noteDiv.className = 'note';

		const noteHeader = document.createElement('div');
		noteHeader.className = 'note-header';

		const noteName = document.createElement('span');
		noteName.className = 'note-name';
		noteName.textContent = note.noteName;

		const noteUUID = document.createElement('span');
		noteUUID.className = 'note-uuid';
		noteUUID.textContent = \`(UUID: \${note.noteUUID})\`;

		const noteTags = document.createElement('span');
		noteTags.className = 'note-tags';
		const noteTagsList = Array.isArray(note.noteTags) ? note.noteTags : [];
		noteTags.textContent = \`Tags: \${noteTagsList.join(', ')}\`;

		noteHeader.appendChild(noteName);
		noteHeader.appendChild(noteUUID);
		noteHeader.appendChild(noteTags);

		noteDiv.appendChild(noteHeader);

		// Display links under the note
		note.links.forEach(link => {
		  const linkDiv = document.createElement('div');
		  linkDiv.className = 'link';
		  linkDiv.textContent = \`\${link.linkName} (\${link.linkFormat})\`;

		  // Make the link clickable (restrict to http/https protocols)
		  linkDiv.addEventListener('click', () => {
			try {
			  const parsed = new URL(link.linkURL);
			  if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
				window.open(parsed.href, '_blank', 'noopener,noreferrer');
			  }
			} catch {
			  // Ignore malformed or unsupported URLs
			}
		  });

		  noteDiv.appendChild(linkDiv);
		});

		container.appendChild(noteDiv);
	  });
	}

	// Function to toggle dark mode
	function toggleDarkMode() {
		const body = document.body;
		const notes = document.querySelectorAll('.note');
		const links = document.querySelectorAll('.link');

		body.classList.toggle('dark-mode');

		notes.forEach(note => {
			note.classList.toggle('dark-mode');
		});

		links.forEach(link => {
			link.classList.toggle('dark-mode');
		});
	}

	// Event listener for the toggle button
	document.getElementById('toggleDarkMode').addEventListener('click', toggleDarkMode);

	// Initialize the page
	populateFilters();
	displayNotes();

	// Add event listeners to filters
	document.getElementById('linkTypeFilter').addEventListener('change', displayNotes);
	document.getElementById('linkFormatFilter').addEventListener('change', displayNotes);

  </script>

</body>
</html>
`;
}
