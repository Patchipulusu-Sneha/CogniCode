// Default mock database structure for LeetCode platform
export const DEFAULT_DB = {
  users: [
    {
      id: 1,
      username: "student",
      password: "password",
      email: "student@leetcode.com",
      solved: [1],
      attempts: 4,
      streak: 3,
      streakDates: ["2026-08-21", "2026-08-22", "2026-08-23"],
      activeDays: 5,
      points: 100,
      accuracy: 75, // percentage
      status: "Active", // "Active" | "Banned"
      preferences: { theme: "dark" }
    },
    {
      id: 2,
      username: "coder_pro",
      password: "password",
      email: "pro@leetcode.com",
      solved: [1, 2],
      attempts: 5,
      streak: 12,
      streakDates: ["2026-08-21", "2026-08-22", "2026-08-23"],
      activeDays: 14,
      points: 250,
      accuracy: 85,
      status: "Active",
      preferences: { theme: "dark" }
    },
    {
      id: 3,
      username: "algo_expert",
      password: "password",
      email: "expert@leetcode.com",
      solved: [1, 2, 3],
      attempts: 12,
      streak: 25,
      streakDates: ["2026-08-22", "2026-08-23"],
      activeDays: 30,
      points: 450,
      accuracy: 68,
      status: "Active",
      preferences: { theme: "light" }
    }
  ],
  admin: {
    username: "admin",
    password: "admin",
    email: "admin@leetcode.com",
    role: "admin"
  },
  problems: [
    {
      id: 1,
      title: "Two Sum",
      difficulty: "Easy",
      acceptance: "48.2%",
      category: "Algorithms",
      tags: ["Arrays", "Hash Table"],
      description: "Given an array of integers `nums` and an integer `target`, return *indices of the two numbers such that they add up to `target`*.\n\nYou may assume that each input would have ***exactly* one solution**, and you may not use the *same* element twice.\n\nYou can return the answer in any order.",
      constraints: "- `2 <= nums.length <= 10^4`\n- `-10^9 <= nums[i] <= 10^9`\n- `-10^9 <= target <= 10^9`\n- **Only one valid answer exists.**",
      sampleTestCases: [
        { input: "[2,7,11,15]\n9", output: "[0,1]" },
        { input: "[3,2,4]\n6", output: "[1,2]" }
      ],
      hiddenTestCases: [
        { input: "[3,3]\n6", output: "[0,1]" }
      ],
      driverTemplates: {
        javascript: `// Boilerplate code
function twoSum(nums, target) {
    // Write your code here
    
}`,
        python: `def twoSum(nums: list[int], target: int) -> list[int]:
    # Write your code here
    pass`,
        cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        
    }
};`,
        java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        
    }
}`
      }
    },
    {
      id: 2,
      title: "Reverse Integer",
      difficulty: "Medium",
      acceptance: "31.5%",
      category: "Algorithms",
      tags: ["Math"],
      description: "Given a signed 32-bit integer `x`, return `x` *with its digits reversed*. If reversing `x` causes the value to go outside the signed 32-bit integer range `[-2^31, 2^31 - 1]`, then return `0`.\n\n**Assume the environment does not allow you to store 64-bit integers (signed or unsigned).**",
      constraints: "- `-2^31 <= x <= 2^31 - 1`",
      sampleTestCases: [
        { input: "123", output: "321" },
        { input: "-123", output: "-321" }
      ],
      hiddenTestCases: [
        { input: "120", output: "21" }
      ],
      driverTemplates: {
        javascript: `function reverse(x) {
    // Write your code here
    
}`,
        python: `def reverse(x: int) -> int:
    # Write your code here
    pass`,
        cpp: `class Solution {
public:
    int reverse(int x) {
        
    }
};`,
        java: `class Solution {
    public int reverse(int x) {
        
    }
}`
      }
    },
    {
      id: 3,
      title: "Longest Palindromic Substring",
      difficulty: "Hard",
      acceptance: "25.1%",
      category: "Algorithms",
      tags: ["String", "Dynamic Programming"],
      description: "Given a string `s`, return *the longest palindromic substring* in `s`.",
      constraints: "- `1 <= s.length <= 1000`\n- `s` consists of only digits and English letters.",
      sampleTestCases: [
        { input: "\"babad\"", output: "\"bab\"" },
        { input: "\"cbbd\"", output: "\"bb\"" }
      ],
      hiddenTestCases: [
        { input: "\"a\"", output: "\"a\"" }
      ],
      driverTemplates: {
        javascript: `function longestPalindrome(s) {
    // Write your code here
    
}`,
        python: `def longestPalindrome(s: str) -> str:
    # Write your code here
    pass`,
        cpp: `class Solution {
public:
    string longestPalindrome(string s) {
        
    }
};`,
        java: `class Solution {
    public String longestPalindrome(String s) {
        
    }
}`
      }
    }
  ],
  submissions: [
    {
      id: 101,
      userId: 1,
      username: "student",
      problemId: 1,
      problemTitle: "Two Sum",
      status: "Accepted",
      runtime: 52,
      memory: 42.1,
      timestamp: "2026-08-23T10:15:30Z",
      code: "function twoSum(nums, target) { return [0, 1]; }",
      language: "javascript"
    },
    {
      id: 102,
      userId: 1,
      username: "student",
      problemId: 2,
      problemTitle: "Reverse Integer",
      status: "Wrong Answer",
      runtime: 68,
      memory: 41.5,
      timestamp: "2026-08-23T11:22:15Z",
      code: "function reverse(x) { return x; }",
      language: "javascript"
    }
  ],
  courses: [
    {
      id: "sql",
      title: "Structured Query Language (SQL)",
      description: "Master relational database querying, joins, aggregate functions, and subqueries.",
      modules: [
        {
          id: "sql-1",
          title: "Introduction to SQL & SELECT",
          content: "## SQL Basics\nSQL (Structured Query Language) is the standard language for relational databases.\n\n### The SELECT Statement\nThe SELECT statement is used to retrieve data from a table.\n\n```sql\nSELECT name, country FROM Users;\n```\n\n### Filters with WHERE\nYou can filter rows using the WHERE clause:\n```sql\nSELECT * FROM Users WHERE country = 'USA';\n```",
          mcqs: [
            {
              id: "sql-m1",
              question: "Which keyword is used to fetch unique values?",
              options: ["DIFFERENT", "UNIQUE", "DISTINCT", "ONLY"],
              answer: 2,
              explanation: "The DISTINCT keyword is used to return only distinct (different) values."
            },
            {
              id: "sql-m2",
              question: "Which of the following retrieves all rows and columns from table 'Users'?",
              options: ["SELECT * FROM Users", "SELECT ALL FROM Users", "GET * FROM Users", "SELECT Users"],
              answer: 0,
              explanation: "The asterisk (*) acts as a wildcard representing all columns."
            }
          ],
          sandboxQuery: "SELECT * FROM Users WHERE country = 'USA'",
          schema: "Users(id INT, name VARCHAR, country VARCHAR)",
          tableData: [
            { id: 1, name: "Alice", country: "USA" },
            { id: 2, name: "Bob", country: "Canada" },
            { id: 3, name: "Charlie", country: "USA" },
            { id: 4, name: "Diana", country: "UK" }
          ]
        },
        {
          id: "sql-2",
          title: "JOINS & Relational Data",
          content: "## SQL JOINS\nA JOIN clause is used to combine rows from two or more tables, based on a related column between them.\n\n### Types of Joins\n- **INNER JOIN**: Returns records that have matching values in both tables.\n- **LEFT JOIN**: Returns all records from the left table, and matched records from the right.",
          mcqs: [
            {
              id: "sql-m3",
              question: "Which join returns all records from the left table, and matched records from the right table?",
              options: ["RIGHT JOIN", "LEFT JOIN", "INNER JOIN", "FULL JOIN"],
              answer: 1,
              explanation: "A LEFT JOIN returns all records from the left table (table1), and the matched records from the right table (table2)."
            }
          ],
          sandboxQuery: "SELECT orders.id, Users.name FROM orders INNER JOIN Users ON orders.user_id = Users.id",
          schema: "Orders(order_id INT, user_id INT, amount FLOAT); Users(id INT, name VARCHAR)",
          tableData: [
            { id: 1, name: "Alice" },
            { id: 2, name: "Bob" },
            { order_id: 201, user_id: 1, amount: 99.9 },
            { order_id: 202, user_id: 2, amount: 49.5 }
          ]
        }
      ]
    },
    {
      id: "os",
      title: "Operating Systems (OS)",
      description: "Understand processes, CPU scheduling, thread synchronization, memory management, and file systems.",
      modules: [
        {
          id: "os-1",
          title: "Process States and Lifecycle",
          content: "## Process States\nAn operating system process has a life cycle containing several states:\n\n- **New**: The process is being created.\n- **Ready**: The process is waiting to be assigned to a processor.\n- **Running**: Instructions are being executed.\n- **Waiting**: The process is waiting for some event (such as an I/O completion).\n- **Terminated**: The process has finished execution.\n\n```\n[New] -> [Ready] <-> [Running] -> [Terminated]\n             ^          |\n             |--[Waiting]--|\n```",
          mcqs: [
            {
              id: "os-m1",
              question: "Which scheduler selects which process should be executed next by the CPU?",
              options: ["Long-term scheduler", "Medium-term scheduler", "Short-term (CPU) scheduler", "I/O scheduler"],
              answer: 2,
              explanation: "The short-term scheduler (or CPU scheduler) selects a process from the ready queue and allocates the CPU to it."
            }
          ],
          sandboxQuery: "spawn process_A",
          schema: "Commands: spawn <name>, wait, terminate <pid>",
          tableData: [
            { pid: 1, name: "systemd", state: "Running" },
            { pid: 102, name: "kworker", state: "Ready" }
          ]
        }
      ]
    },
    {
      id: "dbms",
      title: "Database Management Systems (DBMS)",
      description: "Master database systems design, normalization (1NF, 2NF, 3NF, BCNF), and ACID transactions.",
      modules: [
        {
          id: "dbms-1",
          title: "ACID Properties & Transactions",
          content: "## Relational Transactions\nA transaction is a single logical unit of work. To ensure integrity, DBMS enforces **ACID** properties:\n\n- **Atomicity**: Either all operations succeed, or none do (All-or-Nothing).\n- **Consistency**: A transaction transforms the database from one valid state to another.\n- **Isolation**: Concurrent transactions execute without cross-interference.\n- **Durability**: Once committed, changes survive system crashes.",
          mcqs: [
            {
              id: "dbms-m1",
              question: "Which ACID property guarantees that database changes persist even during a power outage?",
              options: ["Atomicity", "Consistency", "Isolation", "Durability"],
              answer: 3,
              explanation: "Durability guarantees that once a transaction has been committed, it will remain in the system even in the event of database crashes."
            }
          ],
          sandboxQuery: "BEGIN TRANSACTION; UPDATE Accounts SET balance = balance - 100 WHERE id = 1; COMMIT;",
          schema: "Accounts(id INT, name VARCHAR, balance FLOAT)",
          tableData: [
            { id: 1, name: "Alice", balance: 500.0 },
            { id: 2, name: "Bob", balance: 250.0 }
          ]
        }
      ]
    },
    {
      id: "cn",
      title: "Computer Networks (CN)",
      description: "Dive into routing protocols, TCP/IP stack layers, socket programming, DNS, and application protocols.",
      modules: [
        {
          id: "cn-1",
          title: "The TCP/IP 5-Layer Stack Model",
          content: "## Network Layers\nThe internet runs on the TCP/IP stack, typically mapped to 5 layers:\n\n1. **Application Layer**: HTTP, DNS, FTP (user-facing protocols)\n2. **Transport Layer**: TCP, UDP (process-to-process data delivery)\n3. **Network Layer**: IP, ICMP (routing packets across systems)\n4. **Data Link Layer**: Ethernet, Wi-Fi (hop-to-hop frame delivery)\n5. **Physical Layer**: Cables, bits, and electromagnetic waves",
          mcqs: [
            {
              id: "cn-m1",
              question: "At which layer of the TCP/IP stack does the IP protocol operate?",
              options: ["Transport Layer", "Network Layer", "Application Layer", "Data Link Layer"],
              answer: 1,
              explanation: "The IP (Internet Protocol) operates at the Network Layer, routing packets across networks."
            }
          ],
          sandboxQuery: "ping 192.168.1.1",
          schema: "Commands: ping <ip>, nslookup <domain>, traceroute <ip>",
          tableData: [
            { host: "localhost", ip: "127.0.0.1", latency: "0ms" },
            { host: "google.com", ip: "8.8.8.8", latency: "14ms" }
          ]
        }
      ]
    }
  ]
};

export const getMockDb = () => {
  const db = localStorage.getItem("leetcode_mock_db");
  if (!db) {
    localStorage.setItem("leetcode_mock_db", JSON.stringify(DEFAULT_DB));
    return DEFAULT_DB;
  }
  try {
    return JSON.parse(db);
  } catch (e) {
    localStorage.setItem("leetcode_mock_db", JSON.stringify(DEFAULT_DB));
    return DEFAULT_DB;
  }
};

export const saveMockDb = (db) => {
  localStorage.setItem("leetcode_mock_db", JSON.stringify(db));
};
