import { useState } from 'react';
import { CodeEditor } from './CodeEditor';
import { programmingLanguages } from '../data/languages';
import { Code2, BookOpen, Lightbulb, Target } from 'lucide-react';

export function OnlineCompiler() {
  const [selectedLanguage, setSelectedLanguage] = useState('python');
  const [activeTab, setActiveTab] = useState<'practice' | 'problems' | 'tutorials'>('practice');

  const dsPracticeProblems = [
    {
      id: 1,
      title: "Two Sum",
      difficulty: "Easy",
      description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
      hints: [
        "Use a hash map to store values and their indices",
        "For each element, check if target - current element exists in the map"
      ],
      sampleInput: "nums = [2,7,11,15], target = 9",
      expectedOutput: "[0,1]"
    },
    {
      id: 2,
      title: "Valid Parentheses",
      difficulty: "Easy",
      description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.",
      hints: [
        "Use a stack to keep track of opening brackets",
        "When you encounter a closing bracket, check if it matches the most recent opening bracket"
      ],
      sampleInput: "s = \"()[]{}\"",
      expectedOutput: "true"
    },
    {
      id: 3,
      title: "Binary Tree Inorder Traversal",
      difficulty: "Medium",
      description: "Given the root of a binary tree, return the inorder traversal of its nodes' values.",
      hints: [
        "Inorder traversal: left, root, right",
        "Can be implemented recursively or iteratively using a stack"
      ],
      sampleInput: "root = [1,null,2,3]",
      expectedOutput: "[1,3,2]"
    }
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-600 bg-green-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Hard': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  // TODO: Implement problem selection functionality
  /*
  const getInitialCodeForProblem = (problemId: number, language: string) => {
    const templates: { [key: number]: { [key: string]: string } } = {
      1: { // Two Sum
        python: `def two_sum(nums, target):
    """
    Given an array of integers nums and an integer target,
    return indices of the two numbers such that they add up to target.
    """
    # Your code here
    pass

# Test
nums = [2, 7, 11, 15]
target = 9
result = two_sum(nums, target)
print(result)`,
        cpp: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    // Your code here
    return {};
}

int main() {
    vector<int> nums = {2, 7, 11, 15};
    int target = 9;
    vector<int> result = twoSum(nums, target);
    
    cout << "[" << result[0] << "," << result[1] << "]" << endl;
    return 0;
}`,
        java: `import java.util.*;

public class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Your code here
        return new int[]{};
    }
    
    public static void main(String[] args) {
        Solution solution = new Solution();
        int[] nums = {2, 7, 11, 15};
        int target = 9;
        int[] result = solution.twoSum(nums, target);
        
        System.out.println(Arrays.toString(result));
    }
}`
      },
      2: { // Valid Parentheses
        python: `def is_valid(s):
    """
    Given a string s containing just the characters '(', ')', '{', '}', '[' and ']',
    determine if the input string is valid.
    """
    # Your code here
    pass

# Test
s = "()[]{}"
result = is_valid(s)
print(result)`,
        cpp: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool isValid(string s) {
    // Your code here
    return false;
}

int main() {
    string s = "()[]{}";
    bool result = isValid(s);
    cout << (result ? "true" : "false") << endl;
    return 0;
}`,
        java: `import java.util.*;

public class Solution {
    public boolean isValid(String s) {
        // Your code here
        return false;
    }
    
    public static void main(String[] args) {
        Solution solution = new Solution();
        String s = "()[]{}";
        boolean result = solution.isValid(s);
        System.out.println(result);
    }
}`
      }
    };

    return templates[problemId]?.[language] || `// ${language} solution for problem ${problemId}\n\n// Your code here`;
  };
  */

  const renderPracticeTab = () => (
    <div className="h-full">
      <CodeEditor
        language={selectedLanguage}
        className="h-full"
      />
    </div>
  );

  const renderProblemsTab = () => (
    <div className="flex h-full">
      {/* Problems List */}
      <div className="w-1/3 border-r border-gray-200 overflow-y-auto">
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-800">DSA Problems</h3>
          <p className="text-sm text-gray-600">Practice data structures and algorithms</p>
        </div>
        
        <div className="p-4 space-y-4">
          {dsPracticeProblems.map((problem) => (
            <div
              key={problem.id}
              className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 cursor-pointer transition-colors"
              onClick={() => {
                // TODO: Set the problem-specific code template
                // const initialCode = getInitialCodeForProblem(problem.id, selectedLanguage);
                // You can expand this to handle problem selection
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">{problem.title}</h4>
                <span className={`px-2 py-1 text-xs font-medium rounded ${getDifficultyColor(problem.difficulty)}`}>
                  {problem.difficulty}
                </span>
              </div>
              
              <p className="text-sm text-gray-600 mb-3">{problem.description}</p>
              
              <div className="text-xs text-gray-500">
                <div className="mb-1"><strong>Input:</strong> {problem.sampleInput}</div>
                <div><strong>Output:</strong> {problem.expectedOutput}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Code Editor */}
      <div className="flex-1">
        <CodeEditor
          language={selectedLanguage}
          className="h-full"
        />
      </div>
    </div>
  );

  const renderTutorialsTab = () => (
    <div className="p-8 text-center">
      <BookOpen className="w-16 h-16 text-blue-500 mx-auto mb-4" />
      <h3 className="text-xl font-semibold text-gray-800 mb-2">Tutorials Coming Soon</h3>
      <p className="text-gray-600">
        Interactive tutorials and learning materials will be available here.
      </p>
    </div>
  );

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Code2 className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Online Compiler</h1>
              <p className="text-sm text-gray-600 dark:text-gray-300">Write, compile, and run code online</p>
            </div>
          </div>

          {/* Language Selector */}
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Language:</label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {programmingLanguages.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.icon} {lang.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-6 mt-4">
          <button
            onClick={() => setActiveTab('practice')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
              activeTab === 'practice'
                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-600'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>Free Practice</span>
          </button>
          
          <button
            onClick={() => setActiveTab('problems')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
              activeTab === 'problems'
                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-600'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <Target className="w-4 h-4" />
            <span>DSA Problems</span>
          </button>
          
          <button
            onClick={() => setActiveTab('tutorials')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
              activeTab === 'tutorials'
                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-600'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span>Tutorials</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0">
        {activeTab === 'practice' && renderPracticeTab()}
        {activeTab === 'problems' && renderProblemsTab()}
        {activeTab === 'tutorials' && renderTutorialsTab()}
      </div>
    </div>
  );
}
