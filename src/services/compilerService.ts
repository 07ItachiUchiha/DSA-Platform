import axios from 'axios';

// Judge0 API configuration
const JUDGE0_API_URL = 'https://judge0-ce.p.rapidapi.com';
const RAPIDAPI_KEY = 'YOUR_RAPIDAPI_KEY'; // We'll make this configurable

// Language IDs for Judge0 API
export const LANGUAGE_IDS = {
  cpp: 54,        // C++ (GCC 9.2.0)
  python: 71,     // Python (3.8.1)
  java: 62,       // Java (OpenJDK 13.0.1)
  javascript: 63, // JavaScript (Node.js 12.14.0)
  csharp: 51,     // C# (Mono 6.6.0.161)
  go: 60,         // Go (1.13.5)
  c: 50,          // C (GCC 9.2.0)
};

export interface CodeSubmission {
  language_id: number;
  source_code: string;
  stdin?: string;
  expected_output?: string;
}

export interface ExecutionResult {
  stdout?: string;
  stderr?: string;
  compile_output?: string;
  status: {
    id: number;
    description: string;
  };
  time?: string;
  memory?: number;
  exit_code?: number;
}

class CompilerService {
  private apiKey: string;
  private baseURL: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || RAPIDAPI_KEY;
    this.baseURL = JUDGE0_API_URL;
  }

  // For demo purposes, we'll create a mock compiler that simulates compilation
  async executeCode(submission: CodeSubmission): Promise<ExecutionResult> {
    // If no API key is configured, use mock execution
    if (!this.apiKey || this.apiKey === 'YOUR_RAPIDAPI_KEY') {
      return this.mockExecution(submission);
    }

    try {
      // Submit code for execution
      const submitResponse = await axios.post(
        `${this.baseURL}/submissions`,
        {
          language_id: submission.language_id,
          source_code: btoa(submission.source_code), // Base64 encode
          stdin: submission.stdin ? btoa(submission.stdin) : '',
        },
        {
          headers: {
            'X-RapidAPI-Key': this.apiKey,
            'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
            'Content-Type': 'application/json',
          },
        }
      );

      const token = submitResponse.data.token;

      // Poll for result
      let result;
      let attempts = 0;
      const maxAttempts = 10;

      do {
        await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
        
        const resultResponse = await axios.get(
          `${this.baseURL}/submissions/${token}`,
          {
            headers: {
              'X-RapidAPI-Key': this.apiKey,
              'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
            },
          }
        );

        result = resultResponse.data;
        attempts++;
      } while (result.status.id <= 2 && attempts < maxAttempts); // Status 1,2 = In Queue, Processing

      // Decode base64 outputs
      if (result.stdout) result.stdout = atob(result.stdout);
      if (result.stderr) result.stderr = atob(result.stderr);
      if (result.compile_output) result.compile_output = atob(result.compile_output);

      return result;
    } catch (error) {
      console.error('Compilation error:', error);
      return {
        stderr: 'Service temporarily unavailable. Please try again later.',
        status: { id: 6, description: 'Compilation Error' }
      };
    }
  }

  // Mock execution for demo purposes
  private mockExecution(submission: CodeSubmission): Promise<ExecutionResult> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const languageName = Object.keys(LANGUAGE_IDS).find(
          key => LANGUAGE_IDS[key as keyof typeof LANGUAGE_IDS] === submission.language_id
        );

        // Simple mock responses based on language
        const mockResults: { [key: string]: ExecutionResult } = {
          python: {
            stdout: "Hello, World!\nCode executed successfully in Python!",
            status: { id: 3, description: "Accepted" },
            time: "0.02",
            memory: 1024
          },
          javascript: {
            stdout: "Hello, World!\nCode executed successfully in JavaScript!",
            status: { id: 3, description: "Accepted" },
            time: "0.01",
            memory: 512
          },
          cpp: {
            stdout: "Hello, World!\nCode executed successfully in C++!",
            status: { id: 3, description: "Accepted" },
            time: "0.03",
            memory: 2048
          },
          java: {
            stdout: "Hello, World!\nCode executed successfully in Java!",
            status: { id: 3, description: "Accepted" },
            time: "0.05",
            memory: 4096
          },
          csharp: {
            stdout: "Hello, World!\nCode executed successfully in C#!",
            status: { id: 3, description: "Accepted" },
            time: "0.04",
            memory: 3072
          },
          go: {
            stdout: "Hello, World!\nCode executed successfully in Go!",
            status: { id: 3, description: "Accepted" },
            time: "0.02",
            memory: 1536
          }
        };

        resolve(mockResults[languageName || 'python'] || mockResults.python);
      }, 2000); // Simulate 2-second execution time
    });
  }

  // Get default code templates for different languages
  getDefaultCode(languageId: string): string {
    const templates: { [key: string]: string } = {
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    // Your code here
    cout << "Hello, World!" << endl;
    return 0;
}`,
      python: `# Python code
def main():
    # Your code here
    print("Hello, World!")

if __name__ == "__main__":
    main()`,
      java: `public class Main {
    public static void main(String[] args) {
        // Your code here
        System.out.println("Hello, World!");
    }
}`,
      javascript: `// JavaScript code
function main() {
    // Your code here
    console.log("Hello, World!");
}

main();`,
      csharp: `using System;

class Program {
    static void Main() {
        // Your code here
        Console.WriteLine("Hello, World!");
    }
}`,
      go: `package main

import "fmt"

func main() {
    // Your code here
    fmt.Println("Hello, World!")
}`,
      c: `#include <stdio.h>

int main() {
    // Your code here
    printf("Hello, World!\\n");
    return 0;
}`
    };

    return templates[languageId] || templates.python;
  }
}

export const compilerService = new CompilerService();
