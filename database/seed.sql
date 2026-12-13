-- =====================================================================
--  SAMPLE DATA  -  run AFTER schema.sql
--  All demo accounts use the password:  demo1234
--    admin@demo.com   (admin)
--    neha@demo.com    (mentor)     rohit@demo.com (mentor)
--    pooja@demo.com   (mentor, waiting for admin approval)
--    kabir@demo.com   (student, at risk)   aarav@demo.com, isha@demo.com,
--    meera@demo.com, rahul@demo.com, sana@demo.com (students)
-- =====================================================================

TRUNCATE question_suggestions, announcements, sessions, feedback, custom_tasks, topic_notes,
         topic_deadlines, student_progress, student_levels, student_profiles, resources,
         questions, company_requirements, topics, skill_areas, companies, users RESTART IDENTITY CASCADE;

-- 1. SKILL AREAS
INSERT INTO skill_areas (name) VALUES
  ('Aptitude'),
  ('DSA'),
  ('Development'),
  ('System Design'),
  ('Communication'),
  ('Projects'),
  ('Resume');

-- 2. TOPICS
INSERT INTO topics (area_id, name) VALUES
  ((SELECT id FROM skill_areas WHERE name = 'Aptitude'), 'Percentages'),
  ((SELECT id FROM skill_areas WHERE name = 'Aptitude'), 'Time and Work'),
  ((SELECT id FROM skill_areas WHERE name = 'Aptitude'), 'Probability'),
  ((SELECT id FROM skill_areas WHERE name = 'Aptitude'), 'Number Series'),
  ((SELECT id FROM skill_areas WHERE name = 'Aptitude'), 'Puzzles'),
  ((SELECT id FROM skill_areas WHERE name = 'Aptitude'), 'Reading Comprehension'),
  ((SELECT id FROM skill_areas WHERE name = 'DSA'), 'Arrays'),
  ((SELECT id FROM skill_areas WHERE name = 'DSA'), 'Strings'),
  ((SELECT id FROM skill_areas WHERE name = 'DSA'), 'Linked List'),
  ((SELECT id FROM skill_areas WHERE name = 'DSA'), 'Trees'),
  ((SELECT id FROM skill_areas WHERE name = 'DSA'), 'Graphs'),
  ((SELECT id FROM skill_areas WHERE name = 'DSA'), 'Dynamic Programming'),
  ((SELECT id FROM skill_areas WHERE name = 'Development'), 'SQL Basics'),
  ((SELECT id FROM skill_areas WHERE name = 'Development'), 'HTML CSS JS'),
  ((SELECT id FROM skill_areas WHERE name = 'Development'), 'Node Basics'),
  ((SELECT id FROM skill_areas WHERE name = 'System Design'), 'Low Level Design'),
  ((SELECT id FROM skill_areas WHERE name = 'Communication'), 'HR Questions'),
  ((SELECT id FROM skill_areas WHERE name = 'Communication'), 'Group Discussion'),
  ((SELECT id FROM skill_areas WHERE name = 'Communication'), 'Leadership Principles'),
  ((SELECT id FROM skill_areas WHERE name = 'Projects'), 'Project Building'),
  ((SELECT id FROM skill_areas WHERE name = 'Resume'), 'Resume Building');

-- 3. QUESTIONS (inserted in order, so 'first N questions' of a topic is stable)
INSERT INTO questions (topic_id, title, difficulty, platform, link) VALUES
  ((SELECT id FROM topics WHERE name = 'Percentages'), 'Percentages - Practice Set 1', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Percentages'), 'Percentages - Practice Set 2', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Percentages'), 'Percentages - Practice Set 3', 'Medium', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Percentages'), 'Percentages - Practice Set 4', 'Medium', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Percentages'), 'Percentages - Practice Set 5', 'Hard', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Percentages'), 'Percentages - Practice Set 6', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Percentages'), 'Percentages - Practice Set 7', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Percentages'), 'Percentages - Practice Set 8', 'Medium', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Time and Work'), 'Time and Work - Practice Set 1', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Time and Work'), 'Time and Work - Practice Set 2', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Time and Work'), 'Time and Work - Practice Set 3', 'Medium', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Time and Work'), 'Time and Work - Practice Set 4', 'Medium', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Time and Work'), 'Time and Work - Practice Set 5', 'Hard', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Time and Work'), 'Time and Work - Practice Set 6', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Time and Work'), 'Time and Work - Practice Set 7', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Time and Work'), 'Time and Work - Practice Set 8', 'Medium', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Probability'), 'Probability - Practice Set 1', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Probability'), 'Probability - Practice Set 2', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Probability'), 'Probability - Practice Set 3', 'Medium', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Probability'), 'Probability - Practice Set 4', 'Medium', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Probability'), 'Probability - Practice Set 5', 'Hard', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Probability'), 'Probability - Practice Set 6', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Number Series'), 'Number Series - Practice Set 1', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Number Series'), 'Number Series - Practice Set 2', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Number Series'), 'Number Series - Practice Set 3', 'Medium', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Number Series'), 'Number Series - Practice Set 4', 'Medium', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Number Series'), 'Number Series - Practice Set 5', 'Hard', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Number Series'), 'Number Series - Practice Set 6', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Number Series'), 'Number Series - Practice Set 7', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Number Series'), 'Number Series - Practice Set 8', 'Medium', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Puzzles'), 'Puzzles - Practice Set 1', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Puzzles'), 'Puzzles - Practice Set 2', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Puzzles'), 'Puzzles - Practice Set 3', 'Medium', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Puzzles'), 'Puzzles - Practice Set 4', 'Medium', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Puzzles'), 'Puzzles - Practice Set 5', 'Hard', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Puzzles'), 'Puzzles - Practice Set 6', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Reading Comprehension'), 'Reading Comprehension - Practice Set 1', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Reading Comprehension'), 'Reading Comprehension - Practice Set 2', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Reading Comprehension'), 'Reading Comprehension - Practice Set 3', 'Medium', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Reading Comprehension'), 'Reading Comprehension - Practice Set 4', 'Medium', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Reading Comprehension'), 'Reading Comprehension - Practice Set 5', 'Hard', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Reading Comprehension'), 'Reading Comprehension - Practice Set 6', 'Easy', 'Aptitude practice', ''),
  ((SELECT id FROM topics WHERE name = 'Arrays'), 'Two Sum', 'Easy', 'LeetCode', 'https://leetcode.com/problemset/?search=Two%20Sum'),
  ((SELECT id FROM topics WHERE name = 'Arrays'), 'Best Time to Buy and Sell Stock', 'Easy', 'LeetCode', 'https://leetcode.com/problemset/?search=Best%20Time%20to%20Buy%20and%20Sell%20Stock'),
  ((SELECT id FROM topics WHERE name = 'Arrays'), 'Contains Duplicate', 'Easy', 'LeetCode', 'https://leetcode.com/problemset/?search=Contains%20Duplicate'),
  ((SELECT id FROM topics WHERE name = 'Arrays'), 'Maximum Subarray', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Maximum%20Subarray'),
  ((SELECT id FROM topics WHERE name = 'Arrays'), 'Product of Array Except Self', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Product%20of%20Array%20Except%20Self'),
  ((SELECT id FROM topics WHERE name = 'Arrays'), '3Sum', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=3Sum'),
  ((SELECT id FROM topics WHERE name = 'Arrays'), 'Container With Most Water', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Container%20With%20Most%20Water'),
  ((SELECT id FROM topics WHERE name = 'Arrays'), 'Trapping Rain Water', 'Hard', 'LeetCode', 'https://leetcode.com/problemset/?search=Trapping%20Rain%20Water'),
  ((SELECT id FROM topics WHERE name = 'Strings'), 'Valid Anagram', 'Easy', 'LeetCode', 'https://leetcode.com/problemset/?search=Valid%20Anagram'),
  ((SELECT id FROM topics WHERE name = 'Strings'), 'Valid Palindrome', 'Easy', 'LeetCode', 'https://leetcode.com/problemset/?search=Valid%20Palindrome'),
  ((SELECT id FROM topics WHERE name = 'Strings'), 'Longest Substring Without Repeating Characters', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Longest%20Substring%20Without%20Repeating%20Characters'),
  ((SELECT id FROM topics WHERE name = 'Strings'), 'Group Anagrams', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Group%20Anagrams'),
  ((SELECT id FROM topics WHERE name = 'Strings'), 'Longest Palindromic Substring', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Longest%20Palindromic%20Substring'),
  ((SELECT id FROM topics WHERE name = 'Strings'), 'Minimum Window Substring', 'Hard', 'LeetCode', 'https://leetcode.com/problemset/?search=Minimum%20Window%20Substring'),
  ((SELECT id FROM topics WHERE name = 'Linked List'), 'Reverse Linked List', 'Easy', 'LeetCode', 'https://leetcode.com/problemset/?search=Reverse%20Linked%20List'),
  ((SELECT id FROM topics WHERE name = 'Linked List'), 'Merge Two Sorted Lists', 'Easy', 'LeetCode', 'https://leetcode.com/problemset/?search=Merge%20Two%20Sorted%20Lists'),
  ((SELECT id FROM topics WHERE name = 'Linked List'), 'Linked List Cycle', 'Easy', 'LeetCode', 'https://leetcode.com/problemset/?search=Linked%20List%20Cycle'),
  ((SELECT id FROM topics WHERE name = 'Linked List'), 'Remove Nth Node From End of List', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Remove%20Nth%20Node%20From%20End%20of%20List'),
  ((SELECT id FROM topics WHERE name = 'Linked List'), 'Reorder List', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Reorder%20List'),
  ((SELECT id FROM topics WHERE name = 'Linked List'), 'Merge k Sorted Lists', 'Hard', 'LeetCode', 'https://leetcode.com/problemset/?search=Merge%20k%20Sorted%20Lists'),
  ((SELECT id FROM topics WHERE name = 'Trees'), 'Maximum Depth of Binary Tree', 'Easy', 'LeetCode', 'https://leetcode.com/problemset/?search=Maximum%20Depth%20of%20Binary%20Tree'),
  ((SELECT id FROM topics WHERE name = 'Trees'), 'Invert Binary Tree', 'Easy', 'LeetCode', 'https://leetcode.com/problemset/?search=Invert%20Binary%20Tree'),
  ((SELECT id FROM topics WHERE name = 'Trees'), 'Same Tree', 'Easy', 'LeetCode', 'https://leetcode.com/problemset/?search=Same%20Tree'),
  ((SELECT id FROM topics WHERE name = 'Trees'), 'Binary Tree Level Order Traversal', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Binary%20Tree%20Level%20Order%20Traversal'),
  ((SELECT id FROM topics WHERE name = 'Trees'), 'Validate Binary Search Tree', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Validate%20Binary%20Search%20Tree'),
  ((SELECT id FROM topics WHERE name = 'Trees'), 'Lowest Common Ancestor of a Binary Search Tree', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Lowest%20Common%20Ancestor%20of%20a%20Binary%20Search%20Tree'),
  ((SELECT id FROM topics WHERE name = 'Trees'), 'Kth Smallest Element in a BST', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Kth%20Smallest%20Element%20in%20a%20BST'),
  ((SELECT id FROM topics WHERE name = 'Trees'), 'Binary Tree Maximum Path Sum', 'Hard', 'LeetCode', 'https://leetcode.com/problemset/?search=Binary%20Tree%20Maximum%20Path%20Sum'),
  ((SELECT id FROM topics WHERE name = 'Graphs'), 'Number of Islands', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Number%20of%20Islands'),
  ((SELECT id FROM topics WHERE name = 'Graphs'), 'Clone Graph', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Clone%20Graph'),
  ((SELECT id FROM topics WHERE name = 'Graphs'), 'Course Schedule', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Course%20Schedule'),
  ((SELECT id FROM topics WHERE name = 'Graphs'), 'Pacific Atlantic Water Flow', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Pacific%20Atlantic%20Water%20Flow'),
  ((SELECT id FROM topics WHERE name = 'Graphs'), 'Rotting Oranges', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Rotting%20Oranges'),
  ((SELECT id FROM topics WHERE name = 'Graphs'), 'Word Ladder', 'Hard', 'LeetCode', 'https://leetcode.com/problemset/?search=Word%20Ladder'),
  ((SELECT id FROM topics WHERE name = 'Dynamic Programming'), 'Climbing Stairs', 'Easy', 'LeetCode', 'https://leetcode.com/problemset/?search=Climbing%20Stairs'),
  ((SELECT id FROM topics WHERE name = 'Dynamic Programming'), 'House Robber', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=House%20Robber'),
  ((SELECT id FROM topics WHERE name = 'Dynamic Programming'), 'Coin Change', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Coin%20Change'),
  ((SELECT id FROM topics WHERE name = 'Dynamic Programming'), 'Longest Increasing Subsequence', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Longest%20Increasing%20Subsequence'),
  ((SELECT id FROM topics WHERE name = 'Dynamic Programming'), 'Longest Common Subsequence', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Longest%20Common%20Subsequence'),
  ((SELECT id FROM topics WHERE name = 'Dynamic Programming'), 'Word Break', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Word%20Break'),
  ((SELECT id FROM topics WHERE name = 'Dynamic Programming'), 'Partition Equal Subset Sum', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Partition%20Equal%20Subset%20Sum'),
  ((SELECT id FROM topics WHERE name = 'Dynamic Programming'), 'Edit Distance', 'Hard', 'LeetCode', 'https://leetcode.com/problemset/?search=Edit%20Distance'),
  ((SELECT id FROM topics WHERE name = 'SQL Basics'), 'Duplicate Emails', 'Easy', 'LeetCode', 'https://leetcode.com/problemset/?search=Duplicate%20Emails'),
  ((SELECT id FROM topics WHERE name = 'SQL Basics'), 'Customers Who Never Order', 'Easy', 'LeetCode', 'https://leetcode.com/problemset/?search=Customers%20Who%20Never%20Order'),
  ((SELECT id FROM topics WHERE name = 'SQL Basics'), 'Second Highest Salary', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Second%20Highest%20Salary'),
  ((SELECT id FROM topics WHERE name = 'SQL Basics'), 'Rank Scores', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Rank%20Scores'),
  ((SELECT id FROM topics WHERE name = 'SQL Basics'), 'Department Highest Salary', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Department%20Highest%20Salary'),
  ((SELECT id FROM topics WHERE name = 'SQL Basics'), 'Consecutive Numbers', 'Medium', 'LeetCode', 'https://leetcode.com/problemset/?search=Consecutive%20Numbers'),
  ((SELECT id FROM topics WHERE name = 'HTML CSS JS'), 'Build a responsive navbar', 'Easy', 'Build', ''),
  ((SELECT id FROM topics WHERE name = 'HTML CSS JS'), 'Build a to-do list with JavaScript', 'Easy', 'Build', ''),
  ((SELECT id FROM topics WHERE name = 'HTML CSS JS'), 'Build a form with validation', 'Medium', 'Build', ''),
  ((SELECT id FROM topics WHERE name = 'HTML CSS JS'), 'Fetch data from a public API and show it', 'Medium', 'Build', ''),
  ((SELECT id FROM topics WHERE name = 'HTML CSS JS'), 'Build an image slider', 'Medium', 'Build', ''),
  ((SELECT id FROM topics WHERE name = 'HTML CSS JS'), 'Build a weather app', 'Hard', 'Build', ''),
  ((SELECT id FROM topics WHERE name = 'Node Basics'), 'Create a simple Express server', 'Easy', 'Build', ''),
  ((SELECT id FROM topics WHERE name = 'Node Basics'), 'Build a REST API for notes (CRUD)', 'Medium', 'Build', ''),
  ((SELECT id FROM topics WHERE name = 'Node Basics'), 'Add JWT login to your API', 'Medium', 'Build', ''),
  ((SELECT id FROM topics WHERE name = 'Node Basics'), 'Connect your API to a database', 'Hard', 'Build', ''),
  ((SELECT id FROM topics WHERE name = 'Low Level Design'), 'Design a parking lot', 'Medium', 'Design', ''),
  ((SELECT id FROM topics WHERE name = 'Low Level Design'), 'Design a library management system', 'Medium', 'Design', ''),
  ((SELECT id FROM topics WHERE name = 'Low Level Design'), 'Design an elevator system', 'Hard', 'Design', ''),
  ((SELECT id FROM topics WHERE name = 'Low Level Design'), 'Design an LRU cache', 'Hard', 'Design', ''),
  ((SELECT id FROM topics WHERE name = 'HR Questions'), 'Tell me about yourself', 'Easy', 'Practice aloud', ''),
  ((SELECT id FROM topics WHERE name = 'HR Questions'), 'Why do you want to join this company?', 'Easy', 'Practice aloud', ''),
  ((SELECT id FROM topics WHERE name = 'HR Questions'), 'What are your strengths and weaknesses?', 'Easy', 'Practice aloud', ''),
  ((SELECT id FROM topics WHERE name = 'HR Questions'), 'Where do you see yourself in 5 years?', 'Medium', 'Practice aloud', ''),
  ((SELECT id FROM topics WHERE name = 'HR Questions'), 'Describe a challenge you overcame', 'Medium', 'Practice aloud', ''),
  ((SELECT id FROM topics WHERE name = 'HR Questions'), 'Do you have any questions for us?', 'Medium', 'Practice aloud', ''),
  ((SELECT id FROM topics WHERE name = 'Group Discussion'), 'Practice a GD: AI and the future of jobs', 'Medium', 'Practice aloud', ''),
  ((SELECT id FROM topics WHERE name = 'Group Discussion'), 'Practice a GD: Remote work vs office work', 'Medium', 'Practice aloud', ''),
  ((SELECT id FROM topics WHERE name = 'Group Discussion'), 'Practice a GD: Impact of social media on students', 'Medium', 'Practice aloud', ''),
  ((SELECT id FROM topics WHERE name = 'Leadership Principles'), 'Story: Customer Obsession', 'Medium', 'Practice aloud', ''),
  ((SELECT id FROM topics WHERE name = 'Leadership Principles'), 'Story: Ownership', 'Medium', 'Practice aloud', ''),
  ((SELECT id FROM topics WHERE name = 'Leadership Principles'), 'Story: Invent and Simplify', 'Medium', 'Practice aloud', ''),
  ((SELECT id FROM topics WHERE name = 'Leadership Principles'), 'Story: Learn and Be Curious', 'Medium', 'Practice aloud', ''),
  ((SELECT id FROM topics WHERE name = 'Leadership Principles'), 'Story: Bias for Action', 'Medium', 'Practice aloud', ''),
  ((SELECT id FROM topics WHERE name = 'Leadership Principles'), 'Story: Earn Trust', 'Medium', 'Practice aloud', ''),
  ((SELECT id FROM topics WHERE name = 'Leadership Principles'), 'Story: Dive Deep', 'Medium', 'Practice aloud', ''),
  ((SELECT id FROM topics WHERE name = 'Leadership Principles'), 'Story: Deliver Results', 'Medium', 'Practice aloud', ''),
  ((SELECT id FROM topics WHERE name = 'Project Building'), 'Pick a project idea and list its features', 'Easy', 'Task', ''),
  ((SELECT id FROM topics WHERE name = 'Project Building'), 'Build the first working version', 'Medium', 'Task', ''),
  ((SELECT id FROM topics WHERE name = 'Project Building'), 'Deploy it and add a README on GitHub', 'Medium', 'Task', ''),
  ((SELECT id FROM topics WHERE name = 'Resume Building'), 'Write a one-page resume', 'Easy', 'Task', ''),
  ((SELECT id FROM topics WHERE name = 'Resume Building'), 'Add two projects with measurable results', 'Medium', 'Task', ''),
  ((SELECT id FROM topics WHERE name = 'Resume Building'), 'Get the resume reviewed by your mentor', 'Medium', 'Task', '');

-- 4. RESOURCES
INSERT INTO resources (topic_id, title, type, link) VALUES
  ((SELECT id FROM topics WHERE name = 'Percentages'), 'Video tutorials: Percentages', 'Video', 'https://www.youtube.com/results?search_query=Percentages%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Percentages'), 'Notes and articles: Percentages', 'Article', 'https://www.google.com/search?q=Percentages%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'Time and Work'), 'Video tutorials: Time and Work', 'Video', 'https://www.youtube.com/results?search_query=Time%20and%20Work%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Time and Work'), 'Notes and articles: Time and Work', 'Article', 'https://www.google.com/search?q=Time%20and%20Work%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'Probability'), 'Video tutorials: Probability', 'Video', 'https://www.youtube.com/results?search_query=Probability%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Probability'), 'Notes and articles: Probability', 'Article', 'https://www.google.com/search?q=Probability%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'Number Series'), 'Video tutorials: Number Series', 'Video', 'https://www.youtube.com/results?search_query=Number%20Series%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Number Series'), 'Notes and articles: Number Series', 'Article', 'https://www.google.com/search?q=Number%20Series%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'Puzzles'), 'Video tutorials: Puzzles', 'Video', 'https://www.youtube.com/results?search_query=Puzzles%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Puzzles'), 'Notes and articles: Puzzles', 'Article', 'https://www.google.com/search?q=Puzzles%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'Reading Comprehension'), 'Video tutorials: Reading Comprehension', 'Video', 'https://www.youtube.com/results?search_query=Reading%20Comprehension%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Reading Comprehension'), 'Notes and articles: Reading Comprehension', 'Article', 'https://www.google.com/search?q=Reading%20Comprehension%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'Arrays'), 'Video tutorials: Arrays', 'Video', 'https://www.youtube.com/results?search_query=Arrays%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Arrays'), 'Notes and articles: Arrays', 'Article', 'https://www.google.com/search?q=Arrays%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'Strings'), 'Video tutorials: Strings', 'Video', 'https://www.youtube.com/results?search_query=Strings%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Strings'), 'Notes and articles: Strings', 'Article', 'https://www.google.com/search?q=Strings%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'Linked List'), 'Video tutorials: Linked List', 'Video', 'https://www.youtube.com/results?search_query=Linked%20List%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Linked List'), 'Notes and articles: Linked List', 'Article', 'https://www.google.com/search?q=Linked%20List%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'Trees'), 'Video tutorials: Trees', 'Video', 'https://www.youtube.com/results?search_query=Trees%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Trees'), 'Notes and articles: Trees', 'Article', 'https://www.google.com/search?q=Trees%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'Graphs'), 'Video tutorials: Graphs', 'Video', 'https://www.youtube.com/results?search_query=Graphs%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Graphs'), 'Notes and articles: Graphs', 'Article', 'https://www.google.com/search?q=Graphs%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'Dynamic Programming'), 'Video tutorials: Dynamic Programming', 'Video', 'https://www.youtube.com/results?search_query=Dynamic%20Programming%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Dynamic Programming'), 'Notes and articles: Dynamic Programming', 'Article', 'https://www.google.com/search?q=Dynamic%20Programming%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'SQL Basics'), 'Video tutorials: SQL Basics', 'Video', 'https://www.youtube.com/results?search_query=SQL%20Basics%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'SQL Basics'), 'Notes and articles: SQL Basics', 'Article', 'https://www.google.com/search?q=SQL%20Basics%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'HTML CSS JS'), 'Video tutorials: HTML CSS JS', 'Video', 'https://www.youtube.com/results?search_query=HTML%20CSS%20JS%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'HTML CSS JS'), 'Notes and articles: HTML CSS JS', 'Article', 'https://www.google.com/search?q=HTML%20CSS%20JS%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'Node Basics'), 'Video tutorials: Node Basics', 'Video', 'https://www.youtube.com/results?search_query=Node%20Basics%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Node Basics'), 'Notes and articles: Node Basics', 'Article', 'https://www.google.com/search?q=Node%20Basics%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'Low Level Design'), 'Video tutorials: Low Level Design', 'Video', 'https://www.youtube.com/results?search_query=Low%20Level%20Design%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Low Level Design'), 'Notes and articles: Low Level Design', 'Article', 'https://www.google.com/search?q=Low%20Level%20Design%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'HR Questions'), 'Video tutorials: HR Questions', 'Video', 'https://www.youtube.com/results?search_query=HR%20Questions%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'HR Questions'), 'Notes and articles: HR Questions', 'Article', 'https://www.google.com/search?q=HR%20Questions%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'Group Discussion'), 'Video tutorials: Group Discussion', 'Video', 'https://www.youtube.com/results?search_query=Group%20Discussion%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Group Discussion'), 'Notes and articles: Group Discussion', 'Article', 'https://www.google.com/search?q=Group%20Discussion%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'Leadership Principles'), 'Video tutorials: Leadership Principles', 'Video', 'https://www.youtube.com/results?search_query=Leadership%20Principles%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Leadership Principles'), 'Notes and articles: Leadership Principles', 'Article', 'https://www.google.com/search?q=Leadership%20Principles%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'Project Building'), 'Video tutorials: Project Building', 'Video', 'https://www.youtube.com/results?search_query=Project%20Building%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Project Building'), 'Notes and articles: Project Building', 'Article', 'https://www.google.com/search?q=Project%20Building%20interview%20preparation%20notes'),
  ((SELECT id FROM topics WHERE name = 'Resume Building'), 'Video tutorials: Resume Building', 'Video', 'https://www.youtube.com/results?search_query=Resume%20Building%20tutorial'),
  ((SELECT id FROM topics WHERE name = 'Resume Building'), 'Notes and articles: Resume Building', 'Article', 'https://www.google.com/search?q=Resume%20Building%20interview%20preparation%20notes');

-- 5. COMPANIES
INSERT INTO companies (name, note) VALUES
  ('TCS', 'Sample requirements. Admin can edit them.'),
  ('Infosys', 'Sample requirements. Admin can edit them.'),
  ('Amazon', 'Sample requirements. Admin can edit them.'),
  ('Product Startup (Web Role)', 'Sample requirements. Admin can edit them.');

-- 6. COMPANY REQUIREMENTS  (company -> topic -> how many questions are required)
INSERT INTO company_requirements (company_id, topic_id, required_count, sort_order) VALUES
  ((SELECT id FROM companies WHERE name = 'TCS'), (SELECT id FROM topics WHERE name = 'Percentages'), 6, 1),
  ((SELECT id FROM companies WHERE name = 'TCS'), (SELECT id FROM topics WHERE name = 'Time and Work'), 5, 2),
  ((SELECT id FROM companies WHERE name = 'TCS'), (SELECT id FROM topics WHERE name = 'Probability'), 4, 3),
  ((SELECT id FROM companies WHERE name = 'TCS'), (SELECT id FROM topics WHERE name = 'Number Series'), 5, 4),
  ((SELECT id FROM companies WHERE name = 'TCS'), (SELECT id FROM topics WHERE name = 'Reading Comprehension'), 4, 5),
  ((SELECT id FROM companies WHERE name = 'TCS'), (SELECT id FROM topics WHERE name = 'Arrays'), 6, 6),
  ((SELECT id FROM companies WHERE name = 'TCS'), (SELECT id FROM topics WHERE name = 'Strings'), 5, 7),
  ((SELECT id FROM companies WHERE name = 'TCS'), (SELECT id FROM topics WHERE name = 'SQL Basics'), 5, 8),
  ((SELECT id FROM companies WHERE name = 'TCS'), (SELECT id FROM topics WHERE name = 'HR Questions'), 6, 9),
  ((SELECT id FROM companies WHERE name = 'TCS'), (SELECT id FROM topics WHERE name = 'Resume Building'), 3, 10),
  ((SELECT id FROM companies WHERE name = 'Infosys'), (SELECT id FROM topics WHERE name = 'Percentages'), 6, 1),
  ((SELECT id FROM companies WHERE name = 'Infosys'), (SELECT id FROM topics WHERE name = 'Time and Work'), 5, 2),
  ((SELECT id FROM companies WHERE name = 'Infosys'), (SELECT id FROM topics WHERE name = 'Puzzles'), 5, 3),
  ((SELECT id FROM companies WHERE name = 'Infosys'), (SELECT id FROM topics WHERE name = 'Reading Comprehension'), 4, 4),
  ((SELECT id FROM companies WHERE name = 'Infosys'), (SELECT id FROM topics WHERE name = 'Arrays'), 6, 5),
  ((SELECT id FROM companies WHERE name = 'Infosys'), (SELECT id FROM topics WHERE name = 'Strings'), 6, 6),
  ((SELECT id FROM companies WHERE name = 'Infosys'), (SELECT id FROM topics WHERE name = 'Linked List'), 4, 7),
  ((SELECT id FROM companies WHERE name = 'Infosys'), (SELECT id FROM topics WHERE name = 'SQL Basics'), 6, 8),
  ((SELECT id FROM companies WHERE name = 'Infosys'), (SELECT id FROM topics WHERE name = 'HTML CSS JS'), 5, 9),
  ((SELECT id FROM companies WHERE name = 'Infosys'), (SELECT id FROM topics WHERE name = 'HR Questions'), 6, 10),
  ((SELECT id FROM companies WHERE name = 'Infosys'), (SELECT id FROM topics WHERE name = 'Group Discussion'), 3, 11),
  ((SELECT id FROM companies WHERE name = 'Infosys'), (SELECT id FROM topics WHERE name = 'Resume Building'), 3, 12),
  ((SELECT id FROM companies WHERE name = 'Amazon'), (SELECT id FROM topics WHERE name = 'Arrays'), 8, 1),
  ((SELECT id FROM companies WHERE name = 'Amazon'), (SELECT id FROM topics WHERE name = 'Strings'), 6, 2),
  ((SELECT id FROM companies WHERE name = 'Amazon'), (SELECT id FROM topics WHERE name = 'Linked List'), 6, 3),
  ((SELECT id FROM companies WHERE name = 'Amazon'), (SELECT id FROM topics WHERE name = 'Trees'), 8, 4),
  ((SELECT id FROM companies WHERE name = 'Amazon'), (SELECT id FROM topics WHERE name = 'Graphs'), 6, 5),
  ((SELECT id FROM companies WHERE name = 'Amazon'), (SELECT id FROM topics WHERE name = 'Dynamic Programming'), 8, 6),
  ((SELECT id FROM companies WHERE name = 'Amazon'), (SELECT id FROM topics WHERE name = 'Low Level Design'), 4, 7),
  ((SELECT id FROM companies WHERE name = 'Amazon'), (SELECT id FROM topics WHERE name = 'SQL Basics'), 4, 8),
  ((SELECT id FROM companies WHERE name = 'Amazon'), (SELECT id FROM topics WHERE name = 'Project Building'), 3, 9),
  ((SELECT id FROM companies WHERE name = 'Amazon'), (SELECT id FROM topics WHERE name = 'Leadership Principles'), 8, 10),
  ((SELECT id FROM companies WHERE name = 'Amazon'), (SELECT id FROM topics WHERE name = 'Resume Building'), 3, 11),
  ((SELECT id FROM companies WHERE name = 'Product Startup (Web Role)'), (SELECT id FROM topics WHERE name = 'HTML CSS JS'), 6, 1),
  ((SELECT id FROM companies WHERE name = 'Product Startup (Web Role)'), (SELECT id FROM topics WHERE name = 'Node Basics'), 4, 2),
  ((SELECT id FROM companies WHERE name = 'Product Startup (Web Role)'), (SELECT id FROM topics WHERE name = 'SQL Basics'), 4, 3),
  ((SELECT id FROM companies WHERE name = 'Product Startup (Web Role)'), (SELECT id FROM topics WHERE name = 'Arrays'), 5, 4),
  ((SELECT id FROM companies WHERE name = 'Product Startup (Web Role)'), (SELECT id FROM topics WHERE name = 'Strings'), 4, 5),
  ((SELECT id FROM companies WHERE name = 'Product Startup (Web Role)'), (SELECT id FROM topics WHERE name = 'Project Building'), 3, 6),
  ((SELECT id FROM companies WHERE name = 'Product Startup (Web Role)'), (SELECT id FROM topics WHERE name = 'HR Questions'), 6, 7),
  ((SELECT id FROM companies WHERE name = 'Product Startup (Web Role)'), (SELECT id FROM topics WHERE name = 'Resume Building'), 3, 8);

-- 7. USERS  (password for every demo account: demo1234)
INSERT INTO users (name, email, password_hash, role, status, mentor_id, created_at) VALUES
  ('Admin',        'admin@demo.com', '$2a$10$bpZT9z5Tv6IIYOfe6dXG7.n020Bu4py6vFx8t7RlXfZSCSxHQ7Qre', 'admin',   'active',  NULL, NOW() - INTERVAL '90 days'),
  ('Neha Verma',   'neha@demo.com',  '$2a$10$bpZT9z5Tv6IIYOfe6dXG7.n020Bu4py6vFx8t7RlXfZSCSxHQ7Qre', 'mentor',  'active',  NULL, NOW() - INTERVAL '80 days'),
  ('Rohit Sharma', 'rohit@demo.com', '$2a$10$bpZT9z5Tv6IIYOfe6dXG7.n020Bu4py6vFx8t7RlXfZSCSxHQ7Qre', 'mentor',  'active',  NULL, NOW() - INTERVAL '70 days'),
  ('Pooja Singh',  'pooja@demo.com', '$2a$10$bpZT9z5Tv6IIYOfe6dXG7.n020Bu4py6vFx8t7RlXfZSCSxHQ7Qre', 'mentor',  'pending', NULL, NOW() - INTERVAL '2 days');

INSERT INTO users (name, email, password_hash, role, status, mentor_id, created_at) VALUES
  ('Aarav Gupta', 'aarav@demo.com', '$2a$10$bpZT9z5Tv6IIYOfe6dXG7.n020Bu4py6vFx8t7RlXfZSCSxHQ7Qre', 'student', 'active', (SELECT id FROM users WHERE email = 'neha@demo.com'),  NOW() - INTERVAL '40 days'),
  ('Isha Patel',  'isha@demo.com',  '$2a$10$bpZT9z5Tv6IIYOfe6dXG7.n020Bu4py6vFx8t7RlXfZSCSxHQ7Qre', 'student', 'active', (SELECT id FROM users WHERE email = 'neha@demo.com'),  NOW() - INTERVAL '30 days'),
  ('Kabir Singh', 'kabir@demo.com', '$2a$10$bpZT9z5Tv6IIYOfe6dXG7.n020Bu4py6vFx8t7RlXfZSCSxHQ7Qre', 'student', 'active', (SELECT id FROM users WHERE email = 'neha@demo.com'),  NOW() - INTERVAL '35 days'),
  ('Meera Nair',  'meera@demo.com', '$2a$10$bpZT9z5Tv6IIYOfe6dXG7.n020Bu4py6vFx8t7RlXfZSCSxHQ7Qre', 'student', 'active', (SELECT id FROM users WHERE email = 'neha@demo.com'),  NOW() - INTERVAL '28 days'),
  ('Rahul Yadav', 'rahul@demo.com', '$2a$10$bpZT9z5Tv6IIYOfe6dXG7.n020Bu4py6vFx8t7RlXfZSCSxHQ7Qre', 'student', 'active', (SELECT id FROM users WHERE email = 'rohit@demo.com'), NOW() - INTERVAL '20 days'),
  ('Sana Khan',   'sana@demo.com',  '$2a$10$bpZT9z5Tv6IIYOfe6dXG7.n020Bu4py6vFx8t7RlXfZSCSxHQ7Qre', 'student', 'active', (SELECT id FROM users WHERE email = 'rohit@demo.com'), NOW() - INTERVAL '18 days');

-- 8. STUDENT PROFILES  (company chosen, start date in the past, target date in the future)
INSERT INTO student_profiles (user_id, company_id, start_date, target_date, resume_link, project_link) VALUES
  ((SELECT id FROM users WHERE email='aarav@demo.com'), (SELECT id FROM companies WHERE name='Amazon'),   CURRENT_DATE - 40, CURRENT_DATE + 50, 'https://example.com/aarav-resume', 'https://github.com/example/aarav-project'),
  ((SELECT id FROM users WHERE email='isha@demo.com'),  (SELECT id FROM companies WHERE name='TCS'),      CURRENT_DATE - 30, CURRENT_DATE + 30, '', ''),
  ((SELECT id FROM users WHERE email='kabir@demo.com'), (SELECT id FROM companies WHERE name='Infosys'),  CURRENT_DATE - 35, CURRENT_DATE + 25, '', ''),
  ((SELECT id FROM users WHERE email='meera@demo.com'), (SELECT id FROM companies WHERE name='Product Startup (Web Role)'), CURRENT_DATE - 28, CURRENT_DATE + 20, '', ''),
  ((SELECT id FROM users WHERE email='rahul@demo.com'), (SELECT id FROM companies WHERE name='TCS'),      CURRENT_DATE - 20, CURRENT_DATE + 40, '', ''),
  ((SELECT id FROM users WHERE email='sana@demo.com'),  (SELECT id FROM companies WHERE name='Product Startup (Web Role)'), CURRENT_DATE - 18, CURRENT_DATE + 35, '', '');

-- 9. STUDENT LEVELS  (one row for every skill area of the student's company)
INSERT INTO student_levels (user_id, area_id, level)
SELECT sp.user_id, t.area_id,
       CASE u.email WHEN 'aarav@demo.com' THEN 'Intermediate' WHEN 'meera@demo.com' THEN 'Advanced' ELSE 'Beginner' END
FROM student_profiles sp
JOIN users u ON u.id = sp.user_id
JOIN company_requirements cr ON cr.company_id = sp.company_id
JOIN topics t ON t.id = cr.topic_id
GROUP BY sp.user_id, t.area_id, u.email;

-- 10. DEADLINES: spread the company's topics evenly between start_date and target_date
INSERT INTO topic_deadlines (user_id, topic_id, due_date)
SELECT x.user_id, x.topic_id,
       (x.start_date + ROUND(x.rn * GREATEST(x.cnt, x.days)::numeric / x.cnt)::int)
FROM (
    SELECT sp.user_id, cr.topic_id, sp.start_date,
           (sp.target_date - sp.start_date) AS days,
           ROW_NUMBER() OVER (PARTITION BY sp.user_id ORDER BY cr.sort_order) AS rn,
           COUNT(*)     OVER (PARTITION BY sp.user_id) AS cnt
    FROM student_profiles sp
    JOIN company_requirements cr ON cr.company_id = sp.company_id
) x;

-- 11. PROGRESS: mark the first part of each student's roadmap as solved.
--     p_fraction = how much of the roadmap is done, p_inactive = days since last activity.
CREATE FUNCTION pg_temp.seed_progress(p_email TEXT, p_fraction NUMERIC, p_inactive INT) RETURNS VOID AS $$
BEGIN
    INSERT INTO student_progress (user_id, question_id, solved_at)
    SELECT s.user_id, s.question_id, CURRENT_DATE - (p_inactive + (s.n % 14))::int
    FROM (
        SELECT u.id AS user_id, q.id AS question_id,
               ROW_NUMBER() OVER (ORDER BY cr.sort_order, q.id) - 1 AS n,
               COUNT(*) OVER () AS total
        FROM users u
        JOIN student_profiles sp ON sp.user_id = u.id
        JOIN company_requirements cr ON cr.company_id = sp.company_id
        JOIN LATERAL (
            SELECT id FROM questions WHERE topic_id = cr.topic_id ORDER BY id LIMIT cr.required_count
        ) q ON TRUE
        WHERE u.email = p_email
    ) s
    WHERE s.n < ROUND(s.total * p_fraction);
END; $$ LANGUAGE plpgsql;

SELECT pg_temp.seed_progress('aarav@demo.com', 0.55, 0);
SELECT pg_temp.seed_progress('isha@demo.com',  0.70, 1);
SELECT pg_temp.seed_progress('kabir@demo.com', 0.10, 12);
SELECT pg_temp.seed_progress('meera@demo.com', 0.90, 0);
SELECT pg_temp.seed_progress('rahul@demo.com', 0.30, 5);
SELECT pg_temp.seed_progress('sana@demo.com',  0.55, 2);

-- 12. MENTOR DATA
INSERT INTO feedback (student_id, mentor_id, type, rating, message, created_on) VALUES
  ((SELECT id FROM users WHERE email='aarav@demo.com'), (SELECT id FROM users WHERE email='neha@demo.com'), 'Advice', 0,
   'Good pace on Arrays. Start Linked List this week and share a draft of your resume.', CURRENT_DATE - 2),
  ((SELECT id FROM users WHERE email='kabir@demo.com'), (SELECT id FROM users WHERE email='neha@demo.com'), 'Advice', 0,
   'You have missed the last two deadlines. Let us talk this week about what is blocking you.', CURRENT_DATE - 4);

INSERT INTO custom_tasks (student_id, mentor_id, title, note, due_date, done) VALUES
  ((SELECT id FROM users WHERE email='kabir@demo.com'), (SELECT id FROM users WHERE email='neha@demo.com'),
   'Solve 2 easy Array problems and share your notes', 'Start small to get back into the routine.', CURRENT_DATE + 2, FALSE);

INSERT INTO sessions (student_id, mentor_id, session_date, session_time, note) VALUES
  ((SELECT id FROM users WHERE email='kabir@demo.com'), (SELECT id FROM users WHERE email='neha@demo.com'), CURRENT_DATE + 1, '17:00', 'Plan the next two weeks');

INSERT INTO question_suggestions (mentor_id, area_name, topic_name, title, difficulty, platform, link, status) VALUES
  ((SELECT id FROM users WHERE email='neha@demo.com'), 'DSA', 'Arrays', 'Rotate Array', 'Medium', 'LeetCode',
   'https://leetcode.com/problemset/?search=Rotate%20Array', 'pending');

-- 13. ANNOUNCEMENTS
INSERT INTO announcements (title, body, audience, created_on) VALUES
  ('Welcome to the portal', 'Select your target company, choose your levels and follow your roadmap. Your mentor reviews progress every week.', 'all', CURRENT_DATE),
  ('Mentors: review at-risk students', 'Please check the at-risk filter on your dashboard every Monday and leave feedback.', 'mentor', CURRENT_DATE);

