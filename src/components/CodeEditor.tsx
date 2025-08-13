import { useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import { Play, Square, Download, Upload, Copy, RotateCcw } from 'lucide-react';
import { compilerService, LANGUAGE_IDS, ExecutionResult } from '../services/compilerService';
import { useDarkMode } from '../contexts/DarkModeContext';

interface CodeEditorProps {
  language: string;
  initialCode?: string;
  onCodeChange?: (code: string) => void;
  className?: string;
}

export function CodeEditor({ language, initialCode, onCodeChange, className = '' }: CodeEditorProps) {
  const { isDarkMode } = useDarkMode();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const editorRef = useRef<any>(null);
  const [code, setCode] = useState(initialCode || compilerService.getDefaultCode(language));
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [executionTime, setExecutionTime] = useState<string>('');
  const [memory, setMemory] = useState<number>(0);

  // Monaco editor language mapping
  const getMonacoLanguage = (lang: string) => {
    const mapping: { [key: string]: string } = {
      cpp: 'cpp',
      python: 'python',
      java: 'java',
      javascript: 'javascript',
      csharp: 'csharp',
      go: 'go',
      c: 'c'
    };
    return mapping[lang] || 'python';
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor;
    editor.focus();
  };

  const handleCodeChange = (value: string | undefined) => {
    const newCode = value || '';
    setCode(newCode);
    onCodeChange?.(newCode);
  };

  const runCode = async () => {
    if (!code.trim()) {
      setOutput('Error: Please write some code before running.');
      return;
    }

    setIsRunning(true);
    setOutput('Running code...');
    setExecutionTime('');
    setMemory(0);

    try {
      const languageId = LANGUAGE_IDS[language as keyof typeof LANGUAGE_IDS];
      if (!languageId) {
        setOutput('Error: Unsupported language.');
        setIsRunning(false);
        return;
      }

      const result: ExecutionResult = await compilerService.executeCode({
        language_id: languageId,
        source_code: code,
        stdin: input
      });

      // Format output
      let outputText = '';
      
      if (result.status.id === 3) { // Accepted
        outputText = result.stdout || 'Program executed successfully (no output)';
        setExecutionTime(result.time || '0.00');
        setMemory(result.memory || 0);
      } else {
        // Handle errors
        if (result.compile_output) {
          outputText = `Compilation Error:\n${result.compile_output}`;
        } else if (result.stderr) {
          outputText = `Runtime Error:\n${result.stderr}`;
        } else {
          outputText = `Error: ${result.status.description}`;
        }
      }

      setOutput(outputText);
    } catch (error) {
      setOutput('Error: Failed to execute code. Please try again.');
      console.error('Execution error:', error);
    } finally {
      setIsRunning(false);
    }
  };

  const resetCode = () => {
    const defaultCode = compilerService.getDefaultCode(language);
    setCode(defaultCode);
    editorRef.current?.setValue(defaultCode);
    setOutput('');
    setInput('');
    setExecutionTime('');
    setMemory(0);
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    // You could add a toast notification here
  };

  const downloadCode = () => {
    const element = document.createElement('a');
    const file = new Blob([code], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `code.${language === 'cpp' ? 'cpp' : language === 'python' ? 'py' : language === 'java' ? 'java' : 'txt'}`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const uploadCode = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.cpp,.py,.java,.js,.cs,.go,.c,.txt';
    input.onchange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const content = e.target?.result as string;
          setCode(content);
          editorRef.current?.setValue(content);
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <div className={`flex flex-col h-full bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* Header with controls */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 rounded-t-lg">
        <div className="flex items-center space-x-2">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Code Editor</h3>
          <span className="px-2 py-1 text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded">
            {language.toUpperCase()}
          </span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={copyCode}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
            title="Copy code"
          >
            <Copy className="w-4 h-4" />
          </button>
          
          <button
            onClick={uploadCode}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
            title="Upload file"
          >
            <Upload className="w-4 h-4" />
          </button>
          
          <button
            onClick={downloadCode}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
            title="Download code"
          >
            <Download className="w-4 h-4" />
          </button>
          
          <button
            onClick={resetCode}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
            title="Reset to template"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          
          <button
            onClick={runCode}
            disabled={isRunning}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 dark:bg-green-700 text-white rounded-md hover:bg-green-700 dark:hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isRunning ? (
              <Square className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            <span>{isRunning ? 'Running...' : 'Run Code'}</span>
          </button>
        </div>
      </div>

      {/* Editor and IO panel */}
      <div className="flex flex-1 min-h-0">
        {/* Code Editor */}
        <div className="flex-1 border-r border-gray-200">
          <Editor
            height="100%"
            language={getMonacoLanguage(language)}
            value={code}
            onChange={handleCodeChange}
            onMount={handleEditorDidMount}
            theme={isDarkMode ? "vs-dark" : "vs-light"}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              lineNumbers: 'on',
              roundedSelection: false,
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 2,
              wordWrap: 'on'
            }}
          />
        </div>

        {/* Input/Output Panel */}
        <div className="w-80 flex flex-col bg-gray-50 dark:bg-gray-900">
          {/* Input Section */}
          <div className="flex-1 p-4 border-b border-gray-200 dark:border-gray-700">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Input (stdin)
            </label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter input for your program..."
              className="w-full h-32 p-2 border border-gray-300 dark:border-gray-600 rounded-md resize-none bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Output Section */}
          <div className="flex-1 p-4">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Output
              </label>
              {executionTime && (
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {executionTime}s • {memory > 0 ? `${memory} KB` : ''}
                </div>
              )}
            </div>
            <div className="w-full h-32 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 overflow-auto">
              <pre className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                {output || 'Output will appear here...'}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
