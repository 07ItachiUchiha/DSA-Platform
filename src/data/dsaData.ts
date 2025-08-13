import { DSAQuestion, Topic } from '../types';

// Parse CSV data from the provided file
async function loadCSVData(): Promise<string> {
  try {
    console.log('Loading CSV data from /dsa-sheet.csv...');
    const response = await fetch('/dsa-sheet.csv');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const csvText = await response.text();
    console.log(`CSV loaded successfully! ${csvText.split('\n').length} lines`);
    return csvText;
  } catch (error) {
    console.error('Error loading CSV:', error);
    // Return empty string to use embedded fallback data
    return '';
  }
}

function parseCSVData(csvData: string): Topic[] {
  console.log('Parsing CSV data...');
  if (!csvData) {
    console.log('No CSV data, using fallback');
    return getDefaultTopics(); // Use fallback data if CSV loading fails
  }

  const lines = csvData.split('\n');
  console.log(`Processing ${lines.length} CSV lines`);
  const topics: Topic[] = [];
  let currentTopic: Topic | null = null;
  let questionId = 1;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Skip empty lines, commas, and introduction message
    if (!line || line === ',' || line.startsWith('Always remember') || line.startsWith('MORE QUESTION ON HASHMAP')) {
      continue;
    }
    
    // Parse CSV line considering quoted values
    const parts = parseCSVLine(line);
    const title = parts[0]?.replace(/"/g, '').trim();
    const url = parts[1]?.trim();
    
    // Enhanced logic to determine topic headers vs questions
    const isTopicHeader = isTopicHeaderLine(title, url, i, lines);
    
    if (isTopicHeader) {
      // Save previous topic if it exists and has questions
      if (currentTopic && currentTopic.questions.length > 0) {
        topics.push(currentTopic);
      }
      
      currentTopic = {
        id: title.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-'),
        name: title,
        questions: [],
        progress: 0
      };
      console.log(`Created topic: ${title}`);
      
      // If this topic header has a URL, add it as the first question/reference
      if (url && url !== 'Link') {
        const question: DSAQuestion = {
          id: `q-${questionId++}`,
          topic: currentTopic.name,
          title: `${title} - Reference`,
          url: url,
          difficulty: 'Easy',
          completed: false,
          bookmarked: false,
          languages: getSupportedLanguages(url)
        };
        currentTopic.questions.push(question);
      }
    } else if (title && currentTopic && !title.startsWith('Link')) {
      // This is a question - add to current topic
      const question: DSAQuestion = {
        id: `q-${questionId++}`,
        topic: currentTopic.name,
        title: title,
        url: url && url !== 'Link' ? url : undefined,
        difficulty: getDifficulty(title),
        completed: false,
        bookmarked: false,
        languages: getSupportedLanguages(url)
      };
      
      currentTopic.questions.push(question);
    }
  }
  
  // Add the last topic if it exists and has questions
  if (currentTopic && currentTopic.questions.length > 0) {
    topics.push(currentTopic);
  }
  
  console.log(`Parsed ${topics.length} topics with ${topics.reduce((sum, t) => sum + t.questions.length, 0)} total questions`);
  return topics.filter(topic => topic.questions.length > 0);
}

// Enhanced function to determine if a line is a topic header
function isTopicHeaderLine(title: string, url: string | undefined, index: number, lines: string[]): boolean {
  if (!title) return false;
  
  // Known topic headers from the structure analysis
  const knownTopics = [
    'Introduction to any Coding language',
    'Conditionals', 
    'Operators',
    'Loops',
    'Number System',
    'Patterns',
    'Functions and Arrays',
    'Arrays',
    'Binary search implementation',
    '2D Arrays',
    'Arraylist and Strings',
    'Recursion and Backtracking',
    'Recursion on Arrays', 
    'Recursion on the way Down',
    'Recursion on the way Up',
    'Print Encodings of a string',
    'Backtracking',
    'Object Oriented Programming',
    'Linked List',
    'Construction of our own LinkedList',
    'Questions',
    'Stack',
    'Queue',
    'HashMap',
    'Heap/PriorityQueue',
    'TREES',
    'Generic Trees',
    'Binary Trees',
    'Morris Traversal Implementation',
    'Binary Search Trees',
    'AVL Trees / Red-Black Trees'
  ];
  
  // Check if it's a known topic
  if (knownTopics.includes(title)) {
    return true;
  }
  
  // If no URL and the next few lines have URLs, it's likely a topic header
  if (!url) {
    let hasQuestionsFollowing = false;
    for (let j = index + 1; j < Math.min(index + 5, lines.length); j++) {
      const nextLine = lines[j].trim();
      if (nextLine && nextLine !== ',' && nextLine.includes('http')) {
        hasQuestionsFollowing = true;
        break;
      }
    }
    return hasQuestionsFollowing;
  }
  
  return false;
}

// Helper function to parse CSV line considering quoted values
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current);
  return result;
}

// Fallback data for when CSV loading fails
function getDefaultTopics(): Topic[] {
  const fallbackData = `Always remember why you started. All the very best,
,
Introduction to any Coding language,
Data types (Primitive and non-primitve),https://www.w3schools.com/java/java_data_types.asp
How to take input output,https://www.w3schools.com/java/java_user_input.asp
Find average of 3 numbers,https://beginnersbook.com/2020/01/java-program-to-find-average-of-3-numbers/
,
Conditionals,
"Conditionals, if-else statement",https://www.w3schools.com/java/java_conditions.asp
Check postive or negative number,https://www.w3resource.com/java-exercises/conditional-statement/java-conditional-statement-exercise-1.php
,
Loops,
Find factorial of a number,https://www.geeksforgeeks.org/problems/factorial5739/1
Check if a number is prime or not,https://www.geeksforgeeks.org/java/java-prime-number-program/`;

  // Parse the fallback data manually to avoid potential recursion
  const topics: Topic[] = [];
  const lines = fallbackData.split('\n');
  let currentTopic: Topic | null = null;
  let questionId = 1;

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine || trimmedLine === ',' || trimmedLine.startsWith('Always remember')) continue;
    
    const parts = trimmedLine.split(',');
    const title = parts[0]?.replace(/"/g, '').trim();
    const url = parts[1]?.trim();
    
    if (!url && title) {
      if (currentTopic) topics.push(currentTopic);
      currentTopic = {
        id: title.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        name: title,
        questions: [],
        progress: 0
      };
    } else if (title && url && currentTopic) {
      currentTopic.questions.push({
        id: `q-${questionId++}`,
        topic: currentTopic.name,
        title,
        url,
        difficulty: 'Easy',
        completed: false,
        bookmarked: false,
        languages: ['cpp', 'python', 'java']
      });
    }
  }
  
  if (currentTopic) topics.push(currentTopic);
  return topics.filter(topic => topic.questions.length > 0);
}

function getSupportedLanguages(url?: string): string[] {
  if (!url) return ['cpp', 'python', 'java'];
  
  // Determine supported languages based on URL patterns
  const allLanguages = ['cpp', 'python', 'java', 'javascript', 'csharp', 'go'];
  
  if (url.includes('leetcode.com')) {
    return allLanguages; // LeetCode supports all languages
  } else if (url.includes('geeksforgeeks.org')) {
    return ['cpp', 'python', 'java', 'javascript']; // GFG supports these
  } else if (url.includes('w3schools.com')) {
    if (url.includes('/java/')) return ['java'];
    if (url.includes('/python/')) return ['python'];
    if (url.includes('/js/')) return ['javascript'];
    return ['cpp', 'python', 'java'];
  }
  
  return ['cpp', 'python', 'java']; // Default fallback
}

function getDifficulty(title: string): 'Easy' | 'Medium' | 'Hard' {
  const easyKeywords = ['print', 'find', 'check', 'basic', 'simple', 'introduction'];
  const hardKeywords = ['optimize', 'advanced', 'complex', 'algorithm', 'dynamic', 'backtracking'];
  
  const lowerTitle = title.toLowerCase();
  
  if (hardKeywords.some(keyword => lowerTitle.includes(keyword))) {
    return 'Hard';
  }
  
  if (easyKeywords.some(keyword => lowerTitle.includes(keyword))) {
    return 'Easy';
  }
  
  return 'Medium';
}

// Initialize topics with CSV data
let dsaTopicsCache: Topic[] | null = null;

export async function getDSATopics(): Promise<Topic[]> {
  if (dsaTopicsCache) return dsaTopicsCache;
  
  const csvData = await loadCSVData();
  dsaTopicsCache = parseCSVData(csvData);
  return dsaTopicsCache;
}

// Synchronous version for backward compatibility - will be updated by async version
export let dsaTopics: Topic[] = getDefaultTopics();

// Initialize the topics asynchronously
getDSATopics().then(topics => {
  dsaTopics = topics;
}).catch(error => {
  console.error('Failed to load DSA topics:', error);
  dsaTopics = getDefaultTopics();
});