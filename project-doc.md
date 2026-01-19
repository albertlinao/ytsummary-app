If the app allows, "make me a plan" first.

Make a web app.
Features: 
* Use nextjs and supabase.
* Use mantine ui.
- Add a youtube url 
* Video is analyzed by Gemini AI with the prompt 'Make me a summary for this video, ${url}'.
* Use Google API Key AIzaSyDmFiseC5dqKKId4uUtujFGrZ50MUgFmkE
* The url is saved to a url_table.
- A summary is saved to a summary_table.
- Add a url_summary_table, that uses primary key (url_id, summary_id), to relate both tables. Add a column, "is_favorite", that is a boolean. 
- Allow users to login. Users should only see their own content.
- Allow users to create an account
- Name the app YTSummary
- Maintain a count of how many times the url's are provided.
- If the URL already exists, do not re-summarize. Simply increase the count.
- Add a column in url table, video_duration, to show the length of the video in seconds.
- Display the video_duration as "TIME SAVED" in the table view.
- Allow sort by time saved.
- Allow search by summary content.
