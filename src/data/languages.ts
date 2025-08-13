import { ProgrammingLanguage } from '../types';

export const programmingLanguages: ProgrammingLanguage[] = [
  {
    id: 'cpp',
    name: 'C++',
    icon: '⚡',
    color: 'from-blue-500 to-blue-700',
    extension: '.cpp'
  },
  {
    id: 'python',
    name: 'Python',
    icon: '🐍',
    color: 'from-green-500 to-green-700',
    extension: '.py'
  },
  {
    id: 'java',
    name: 'Java',
    icon: '☕',
    color: 'from-orange-500 to-red-600',
    extension: '.java'
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    icon: '🟨',
    color: 'from-yellow-400 to-yellow-600',
    extension: '.js'
  },
  {
    id: 'csharp',
    name: 'C#',
    icon: '🔷',
    color: 'from-purple-500 to-purple-700',
    extension: '.cs'
  },
  {
    id: 'go',
    name: 'Go',
    icon: '🔵',
    color: 'from-cyan-500 to-blue-600',
    extension: '.go'
  }
];

export const getLanguageById = (id: string): ProgrammingLanguage | undefined => {
  return programmingLanguages.find(lang => lang.id === id);
};

export const getLanguageResources = (language: string, questionTitle: string) => {
  const baseUrls = {
    cpp: {
      tutorial: 'https://www.geeksforgeeks.org/c-plus-plus/',
      practice: 'https://leetcode.com/problemset/all/',
      documentation: 'https://cppreference.com/'
    },
    python: {
      tutorial: 'https://www.geeksforgeeks.org/python-programming-language/',
      practice: 'https://leetcode.com/problemset/all/',
      documentation: 'https://docs.python.org/3/'
    },
    java: {
      tutorial: 'https://www.geeksforgeeks.org/java/',
      practice: 'https://leetcode.com/problemset/all/',
      documentation: 'https://docs.oracle.com/en/java/'
    },
    javascript: {
      tutorial: 'https://www.geeksforgeeks.org/javascript/',
      practice: 'https://leetcode.com/problemset/all/',
      documentation: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript'
    },
    csharp: {
      tutorial: 'https://www.geeksforgeeks.org/csharp-programming-language/',
      practice: 'https://leetcode.com/problemset/all/',
      documentation: 'https://docs.microsoft.com/en-us/dotnet/csharp/'
    },
    go: {
      tutorial: 'https://www.geeksforgeeks.org/go-programming-language-introduction/',
      practice: 'https://leetcode.com/problemset/all/',
      documentation: 'https://golang.org/doc/'
    }
  };

  return baseUrls[language as keyof typeof baseUrls] || baseUrls.cpp;
};