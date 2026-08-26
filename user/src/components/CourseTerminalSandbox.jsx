import React, { useState, useEffect } from 'react';
import { Terminal, RefreshCw, HelpCircle, Table } from 'lucide-react';

export default function CourseTerminalSandbox({ module }) {
  const [query, setQuery] = useState(module?.sandboxQuery || '');
  const [terminalLogs, setTerminalLogs] = useState([]);
  const [dbData, setDbData] = useState(module?.tableData || []);
  const [schemaText, setSchemaText] = useState(module?.schema || '');

  // Reset sandbox when module changes
  useEffect(() => {
    setQuery(module?.sandboxQuery || '');
    setDbData(module?.tableData || []);
    setSchemaText(module?.schema || '');
    setTerminalLogs([
      { type: 'info', text: `Console sandbox loaded. Type a query/command below and hit Execute.` },
      { type: 'schema', text: `Schema/Context: ${module?.schema || 'Generic sandbox context'}` }
    ]);
  }, [module]);

  const handleExecute = (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    const cmd = query.trim();
    const cleanCmd = cmd.toLowerCase().replace(/\s+/g, ' ');
    const newLogs = [...terminalLogs, { type: 'input', text: `> ${cmd}` }];

    // 1. SQL Execution Simulation
    if (module?.id.startsWith('sql')) {
      if (cleanCmd.startsWith('select * from users')) {
        let filtered = [...dbData].filter(row => row.id || row.name);
        
        if (cleanCmd.includes("where country = 'usa'") || cleanCmd.includes("where country='usa'")) {
          filtered = filtered.filter(row => row.country === 'USA');
        } else if (cleanCmd.includes("where country = 'canada'") || cleanCmd.includes("where country='canada'")) {
          filtered = filtered.filter(row => row.country === 'Canada');
        }
        
        newLogs.push({ type: 'success', text: `Query executed. Returned ${filtered.length} row(s).` });
        newLogs.push({ type: 'table', data: filtered });
      } else if (cleanCmd.startsWith('select name, country from users')) {
        let filtered = dbData.map(row => ({ name: row.name, country: row.country }));
        newLogs.push({ type: 'success', text: `Query executed. Returned ${filtered.length} columns.` });
        newLogs.push({ type: 'table', data: filtered });
      } else {
        newLogs.push({ type: 'error', text: `SQL Error: Near "${cmd.split(' ')[0]}": Syntax error or table not found. (Use 'SELECT * FROM Users' or filter country)` });
      }
    } 
    // 2. OS Shell Commands Simulation
    else if (module?.id.startsWith('os')) {
      if (cleanCmd.startsWith('spawn ')) {
        const procName = cmd.split(' ').slice(1).join(' ');
        const nextPid = Math.max(...dbData.map(p => p.pid), 100) + Math.round(Math.random() * 10) + 1;
        const newProc = { pid: nextPid, name: procName, state: 'Ready' };
        setDbData(prev => [...prev, newProc]);
        newLogs.push({ type: 'success', text: `Process "${procName}" created with PID ${nextPid}. State set to READY.` });
      } else if (cleanCmd.startsWith('terminate ')) {
        const targetPid = parseInt(cmd.split(' ')[1]);
        const exists = dbData.some(p => p.pid === targetPid);
        if (exists) {
          setDbData(prev => prev.filter(p => p.pid !== targetPid));
          newLogs.push({ type: 'success', text: `SIGTERM signal sent to PID ${targetPid}. Process terminated.` });
        } else {
          newLogs.push({ type: 'error', text: `OS Error: Process with PID ${targetPid} not found.` });
        }
      } else if (cleanCmd === 'ps' || cleanCmd === 'wait') {
        newLogs.push({ type: 'info', text: 'Scheduling CPU ticks. Syncing context switch...' });
        newLogs.push({ type: 'table', data: dbData });
      } else {
        newLogs.push({ type: 'error', text: `Command not found: "${cmd}". Available commands: 'spawn <name>', 'terminate <pid>', 'ps'.` });
      }
    }
    // 3. DBMS ACID Transactions Simulation
    else if (module?.id.startsWith('dbms')) {
      if (cleanCmd.startsWith('begin')) {
        newLogs.push({ type: 'info', text: 'Transaction block initialized. Database locked in session.' });
      } else if (cleanCmd.startsWith('commit')) {
        newLogs.push({ type: 'success', text: 'Changes permanently written to disk. Log buffer flushed.' });
      } else if (cleanCmd.startsWith('update accounts set balance')) {
        // e.g. update accounts set balance = balance - 100 where id = 1
        const match = cleanCmd.match(/balance\s*=\s*balance\s*([+-])\s*(\d+)\s*where\s*id\s*=\s*(\d+)/);
        if (match) {
          const sign = match[1];
          const val = parseFloat(match[2]);
          const targetId = parseInt(match[3]);
          
          let updated = false;
          const newDb = dbData.map(acc => {
            if (acc.id === targetId) {
              updated = true;
              return {
                ...acc,
                balance: sign === '-' ? acc.balance - val : acc.balance + val
              };
            }
            return acc;
          });
          
          if (updated) {
            setDbData(newDb);
            newLogs.push({ type: 'success', text: `Updated account ${targetId}. Row affected: 1.` });
          } else {
            newLogs.push({ type: 'error', text: `DBMS Error: Account ID ${targetId} not found.` });
          }
        } else {
          newLogs.push({ type: 'error', text: `Syntax Error: Match not found. Try 'UPDATE Accounts SET balance = balance - 100 WHERE id = 1'` });
        }
      } else {
        newLogs.push({ type: 'error', text: `Invalid transaction state or syntax near "${cmd}". Try: 'BEGIN TRANSACTION;', 'UPDATE Accounts SET balance = balance - 100 WHERE id = 1;', 'COMMIT;'` });
      }
    }
    // 4. CN Diagnostic Networking Simulation
    else if (module?.id.startsWith('cn')) {
      if (cleanCmd.startsWith('ping ')) {
        const ip = cmd.split(' ')[1];
        newLogs.push({ type: 'info', text: `PING ${ip} (56 bytes of data).` });
        newLogs.push({ type: 'info', text: `64 bytes from ${ip}: icmp_seq=1 ttl=54 time=12.4 ms` });
        newLogs.push({ type: 'info', text: `64 bytes from ${ip}: icmp_seq=2 ttl=54 time=14.1 ms` });
        newLogs.push({ type: 'success', text: `--- ${ip} ping statistics ---` });
        newLogs.push({ type: 'success', text: `2 packets transmitted, 2 received, 0% packet loss` });
      } else if (cleanCmd.startsWith('nslookup ')) {
        const domain = cmd.split(' ')[1];
        newLogs.push({ type: 'info', text: `Server:  dns.google` });
        newLogs.push({ type: 'info', text: `Address: 8.8.8.8` });
        newLogs.push({ type: 'success', text: `Non-authoritative answer:` });
        newLogs.push({ type: 'success', text: `Name:    ${domain}` });
        newLogs.push({ type: 'success', text: `Address: 142.250.190.46` });
      } else {
        newLogs.push({ type: 'error', text: `Network tool not found. Commands: 'ping <ip>', 'nslookup <domain>'.` });
      }
    } else {
      newLogs.push({ type: 'success', text: `Executed command successfully.` });
    }

    setTerminalLogs(newLogs);
  };

  const handleReset = () => {
    setDbData(module?.tableData || []);
    setTerminalLogs([
      { type: 'info', text: `Console sandbox reset. Database states reverted to defaults.` },
      { type: 'schema', text: `Schema: ${schemaText}` }
    ]);
  };

  return (
    <div className="flex flex-col bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl h-[420px] font-mono text-xs">
      {/* Sandbox Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-gray-950 border-b border-gray-850">
        <div className="flex items-center gap-2 text-dark-accent">
          <Terminal size={14} />
          <span className="font-semibold uppercase tracking-wider text-[10px]">Sandbox Environment</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            title="Reset Database"
            className="p-1 rounded text-gray-500 hover:text-white transition-colors"
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {/* Database Context Details */}
      <div className="px-4 py-2 bg-gray-900 border-b border-gray-800 text-[10px] text-gray-400 flex items-center gap-2">
        <Table size={12} className="text-light-primary dark:text-dark-accent" />
        <span className="font-bold">Active Table/Context:</span>
        <code className="bg-black/40 px-2 py-0.5 rounded text-green-400 border border-white/5">
          {schemaText || 'N/A'}
        </code>
      </div>

      {/* Terminal View Output */}
      <div className="flex-1 p-4 overflow-y-auto space-y-2 select-text bg-black/40 text-gray-300">
        {terminalLogs.map((log, idx) => {
          if (log.type === 'input') {
            return <div key={idx} className="text-green-400 font-semibold">{log.text}</div>;
          }
          if (log.type === 'error') {
            return <div key={idx} className="text-red-400 font-medium">{log.text}</div>;
          }
          if (log.type === 'success') {
            return <div key={idx} className="text-blue-400 font-medium">{log.text}</div>;
          }
          if (log.type === 'schema') {
            return <div key={idx} className="text-yellow-500/80 italic">{log.text}</div>;
          }
          if (log.type === 'table') {
            const columns = Object.keys(log.data[0] || {});
            if (columns.length === 0) return <div key={idx} className="text-gray-500 font-medium">[Empty Result Set]</div>;
            return (
              <div key={idx} className="my-2 border border-gray-800 rounded overflow-hidden max-w-full">
                <table className="min-w-full divide-y divide-gray-800">
                  <thead className="bg-gray-850">
                    <tr>
                      {columns.map((col, cIdx) => (
                        <th key={cIdx} className="px-3 py-1.5 text-left text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-850 bg-black/20">
                    {log.data.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {columns.map((col, cIdx) => (
                          <td key={cIdx} className="px-3 py-1 text-[10px] text-gray-300 whitespace-nowrap">
                            {typeof row[col] === 'object' ? JSON.stringify(row[col]) : String(row[col])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          return <div key={idx}>{log.text}</div>;
        })}
      </div>

      {/* Terminal Input Bar */}
      <form onSubmit={handleExecute} className="p-2.5 bg-gray-950 flex gap-2 border-t border-gray-850">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter command (e.g. SELECT * FROM Users)"
          className="flex-1 px-3 py-1.5 bg-gray-900 border border-gray-800 rounded text-gray-200 outline-none focus:border-dark-accent font-mono text-xs"
        />
        <button
          type="submit"
          className="px-4 py-1.5 bg-light-primary text-white dark:bg-dark-accent dark:text-dark-bg font-semibold rounded hover:opacity-90 transition-opacity"
        >
          Run
        </button>
      </form>
    </div>
  );
}
