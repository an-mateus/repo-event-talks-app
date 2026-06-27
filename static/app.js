document.addEventListener("DOMContentLoaded", () => {
    // App State
    let releaseNotes = [];
    let selectedNoteId = null;

    // Elements
    const notesContainer = document.getElementById("notes-container");
    const loadingState = document.getElementById("loading-state");
    const errorState = document.getElementById("error-state");
    const errorMessage = document.getElementById("error-message");
    const emptyState = document.getElementById("empty-state");
    
    const refreshBtn = document.getElementById("refresh-btn");
    const retryBtn = document.getElementById("retry-btn");
    const searchInput = document.getElementById("search-input");
    const filterTags = document.querySelectorAll(".filter-tag");
    
    const shareBar = document.getElementById("share-bar");
    const selectionCount = document.getElementById("selection-count");
    const tweetSelectionBtn = document.getElementById("tweet-selection-btn");
    const clearSelectionBtn = document.getElementById("clear-selection-btn");
    
    const tweetModal = document.getElementById("tweet-modal");
    const tweetTextarea = document.getElementById("tweet-textarea");
    const tweetPreviewText = document.getElementById("tweet-preview-text");
    const charCount = document.getElementById("char-count");
    const closeModalBtn = document.getElementById("close-modal-btn");
    const copyTweetBtn = document.getElementById("copy-tweet-btn");
    const xDirectBtn = document.getElementById("x-direct-btn");

    // Initialize Lucide Icons
    lucide.createIcons();

    // Fetch Release Notes
    async function fetchReleaseNotes() {
        showLoading(true);
        try {
            const response = await fetch("/api/notes");
            const data = await response.json();
            if (data.success) {
                releaseNotes = data.entries.map(note => {
                    // Generate a stable unique ID if not present
                    if (!note.id) {
                        note.id = Math.random().toString(36).substring(2, 9);
                    }
                    // Determine category/type based on title or content
                    note.type = determineNoteType(note);
                    return note;
                });
                renderNotes();
            } else {
                showError(data.error || "Failed to load release notes.");
            }
        } catch (err) {
            showError("Network error. Please make sure Flask server is running.");
        } finally {
            showLoading(false);
        }
    }

    // Determine type: Feature, Change, Deprecated
    function determineNoteType(note) {
        const text = (note.title + " " + note.summary).toLowerCase();
        if (text.includes("deprecat") || text.includes("remove") || text.includes("end of support")) {
            return "deprecated";
        }
        if (text.includes("feature") || text.includes("introducing") || text.includes("new") || text.includes("support for") || text.includes("generally available")) {
            return "feature";
        }
        return "change";
    }

    // Render Cards
    function renderNotes() {
        const query = searchInput.value.toLowerCase().trim();
        const activeFilter = document.querySelector(".filter-tag.active").dataset.filter;
        
        let filtered = releaseNotes;

        // Apply search filter
        if (query) {
            filtered = filtered.filter(note => 
                note.title.toLowerCase().includes(query) || 
                note.summary.toLowerCase().includes(query)
            );
        }

        // Apply type filter
        if (activeFilter !== "all") {
            filtered = filtered.filter(note => note.type === activeFilter);
        }

        // Show/hide empty state
        if (filtered.length === 0) {
            notesContainer.innerHTML = "";
            emptyState.classList.remove("hidden");
            return;
        } else {
            emptyState.classList.add("hidden");
        }

        notesContainer.innerHTML = filtered.map(note => {
            const dateStr = formatDate(note.updated);
            const isSelected = selectedNoteId === note.id;
            
            let badgeClass = "badge-change";
            let badgeLabel = "Change";
            if (note.type === "feature") {
                badgeClass = "badge-feature";
                badgeLabel = "Feature";
            } else if (note.type === "deprecated") {
                badgeClass = "badge-deprecated";
                badgeLabel = "Deprecated";
            }

            return `
                <div class="note-card ${isSelected ? 'selected' : ''}" data-id="${note.id}">
                    <div class="card-select-area">
                        <div class="checkbox-custom">
                            <i data-lucide="check"></i>
                        </div>
                    </div>
                    <div class="card-content-area">
                        <div class="card-meta">
                            <span class="badge-tag ${badgeClass}">${badgeLabel}</span>
                            <span class="date-text">${dateStr}</span>
                        </div>
                        <h3 class="card-title">${escapeHTML(note.title)}</h3>
                        <div class="card-summary">${note.summary}</div>
                    </div>
                </div>
            `;
        }).join("");

        // Initialize Lucide Icons for dynamic content
        lucide.createIcons();

        // Attach card click events
        document.querySelectorAll(".note-card").forEach(card => {
            card.addEventListener("click", (e) => {
                // If clicking links in summary, don't trigger selection
                if (e.target.tagName === 'A') return;
                
                const noteId = card.dataset.id;
                selectNote(noteId);
            });
        });
    }

    // Select Note helper
    function selectNote(noteId) {
        if (selectedNoteId === noteId) {
            selectedNoteId = null;
        } else {
            selectedNoteId = noteId;
        }
        
        // Rerender to show checked state
        renderNotes();
        updateShareBar();
    }

    // Update Bottom Share Bar state
    function updateShareBar() {
        if (selectedNoteId) {
            selectionCount.textContent = "1 update selected";
            shareBar.classList.remove("hidden");
        } else {
            shareBar.classList.add("hidden");
        }
    }

    // Compose Tweet Content from selected note
    function getSelectedNote() {
        return releaseNotes.find(note => note.id === selectedNoteId);
    }

    function composeTweetText(note) {
        const cleanTitle = note.title.replace(/BigQuery release notes:\s*/i, "").trim();
        // Extract plain text snippet from summary HTML
        const tempDiv = document.createElement("div");
        tempDiv.innerHTML = note.summary;
        let plainText = tempDiv.textContent || tempDiv.innerText || "";
        
        // Trim and format snippet
        plainText = plainText.replace(/\s+/g, ' ').trim();
        if (plainText.length > 120) {
            plainText = plainText.substring(0, 120) + "...";
        }

        const tag = note.type === "feature" ? "🚀 #BigQuery Update" : "⚡ #BigQuery Update";
        return `${tag}: ${cleanTitle}\n\n"${plainText}"\n\nRead more: https://cloud.google.com/bigquery/docs/release-notes`;
    }

    // Open Modal
    function openTweetModal() {
        const note = getSelectedNote();
        if (!note) return;

        const defaultTweet = composeTweetText(note);
        tweetTextarea.value = defaultTweet;
        updateTweetPreview();
        tweetModal.classList.remove("hidden");
    }

    // Close Modal
    function closeTweetModal() {
        tweetModal.classList.add("hidden");
    }

    // Update Tweet Preview & Counter
    function updateTweetPreview() {
        const text = tweetTextarea.value;
        charCount.textContent = text.length;
        tweetPreviewText.textContent = text;
        
        if (text.length > 280) {
            charCount.style.color = "#ef4444";
        } else {
            charCount.style.color = "var(--text-muted)";
        }
    }

    // Setup Event Listeners
    refreshBtn.addEventListener("click", () => {
        // Spin the icon
        const icon = refreshBtn.querySelector(".btn-icon");
        icon.classList.add("spinning");
        fetchReleaseNotes().finally(() => {
            icon.classList.remove("spinning");
        });
    });

    retryBtn.addEventListener("click", fetchReleaseNotes);
    
    searchInput.addEventListener("input", renderNotes);
    
    filterTags.forEach(tag => {
        tag.addEventListener("click", () => {
            filterTags.forEach(t => t.classList.remove("active"));
            tag.classList.add("active");
            renderNotes();
        });
    });

    clearSelectionBtn.addEventListener("click", () => {
        selectedNoteId = null;
        renderNotes();
        updateShareBar();
    });

    tweetSelectionBtn.addEventListener("click", openTweetModal);
    closeModalBtn.addEventListener("click", closeTweetModal);
    
    tweetTextarea.addEventListener("input", updateTweetPreview);

    copyTweetBtn.addEventListener("click", () => {
        navigator.clipboard.writeText(tweetTextarea.value)
            .then(() => {
                const originalText = copyTweetBtn.querySelector("span").textContent;
                copyTweetBtn.querySelector("span").textContent = "Copied!";
                setTimeout(() => {
                    copyTweetBtn.querySelector("span").textContent = originalText;
                }, 2000);
            })
            .catch(() => alert("Failed to copy. Please copy manually."));
    });

    xDirectBtn.addEventListener("click", () => {
        const text = encodeURIComponent(tweetTextarea.value);
        window.open(`https://twitter.com/intent/tweet?text=${text}`, "_blank");
    });

    // Helper functions
    function showLoading(show) {
        if (show) {
            loadingState.classList.remove("hidden");
            notesContainer.classList.add("hidden");
            errorState.classList.add("hidden");
        } else {
            loadingState.classList.add("hidden");
            notesContainer.classList.remove("hidden");
        }
    }

    function showError(msg) {
        errorMessage.textContent = msg;
        errorState.classList.remove("hidden");
        notesContainer.classList.add("hidden");
        loadingState.classList.add("hidden");
    }

    function formatDate(dateStr) {
        if (!dateStr) return "";
        try {
            const date = new Date(dateStr);
            return date.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric"
            });
        } catch (e) {
            return dateStr;
        }
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // Start App
    fetchReleaseNotes();
});
