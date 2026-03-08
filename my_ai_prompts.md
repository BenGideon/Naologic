# My AI Prompts — Work Order Schedule Timeline

All prompts sent to Claude Code during this project, organized by session.

> **Note:** One or more sessions prior to Session 2 are not captured here. The earliest known checkpoint is that Session 1 ended mid-task while updating `angular.json` after moving `styles.scss` into `src/styles/`.

---

## Session 2 (Summarized)

1. Update last_chat_saved.md
2. put scss partials in a folder called partials in the styles folder.
3. create a partial for the design tokens and move the design tokens from the styles.scss file into the newly created partial
4. Create badge component in the component folder. It will have 4 variants: open, complete, in progress, and blocked
5. Update the Status formfield in the work order form to have a default of 'Blocked' when the user is creating a new work order.
6. Create a vertical indicator component in the features/timeline and replace it in the timeline.component.html and ts
7. The 'current month' label should be underneath the table column header, not sharing space with the table header column. Let me know if you need a screenshot. The Work Order Schedule - Default in Sketch has a good example of it.
8. revert this change
9. Remove all 'open' work orders in the table.
10. Add an open work order to spartan manufacturing
11. Update the work order bars to match the work centers that they are in the same row with
12. Remember when I said to update the default on status in work-order-form to Blocked? Yeah, set it back to 'open'
13. Update last_chat_saved.md
14. Update fonts from the @import in styles.scss to `<link rel="stylesheet" href="...">`
15. Can we update the Timescale to make the default Day
16. Right now, can we comment out the vertical indicator? I'll work on it later

---

## Session 3

1. In work-order-bar component, convert the three-dot menu trigger and the corressponding dropdown into a component called work-order-edit-menu-dropdown
2. Make the work-order-edit-menu-dropdown menu always appear "on top" of any work-order-bar on the table when triggered
3. update last_chat_saved.md
4. Can you capture all my AI prompts and create a markdown file call my_ai_prompts.md?

---

## Session 4

1. Add the same kind of transition on the work-order-panel when closing it as we do when we open it.
2. Re-add the "save" text back to the button inside panel-header when an existing work order is opened
3. Update last_chat_saved.md and my_ai_prompts.md
4. Without editing the code, can you explain why the table in my code looks shorter than the table in the sketch (use work order schedule - default as an example)?
5. What changes would I need to make in the code so that the rows that have data in them keep their size, but the rest of the table appears to fill the remaining viewport?
6. Lets implement this plan.
7. In the timeline.component.html, there is the page title. Can you turn this into a component and then put it in the layouts folder?
8. in layouts folder, create the work-order-layout component
9. I want the work-order-layout component to house everything in the app-timeline component
10. Reverse this. What you did is not quite what I want. I want the Work Order Layout to be the template for the app-root level. Then put the app-timeline component in the work-order-layout component.
11. For conveyor build #3, can you make it so it does not go past Mar 13th?
12. Update the work order edit menu three dot button so when it is triggered, it does not disappear when you are no longer hovering over it. While the dropdown menu is showing, the button should show
13. Update last_chat_saved and my_ai_prompts.md

---

## Session 5

1. For the work-order-edit-menu-dropdown, can you please replace it with ng-select with similar styling?
2. Remove the "Hour" option from timescale. I only need access to day, week, and month.
3. Create a component called current-date-indicator. Put it in the features/timeline folder. This component will always be in the first row of the table after the header row. It will be in the column that is representative of that current day/week/month. Do not create its own row in the table for this component. It will share in the first row w/ whatever work order company that resides there. There are three variants: current day, current week, and current month. It will be styled like a badge. [with specific CSS for container and text] The z-index of this component should always be above that of the work-order-bar component so it appears on top of it. When the timescale dropdown changes, the current-date-indicator should change.
4. The current-date-indicator should appear at the top left of the cell.
5. Create a folder in features/timeline called indicators. Then move the current-date-indicator component and vertical-indicator component into that newly created folder.
6. Uncomment out app-vertical-indicator in timeline.component.html
7. Update last_chat_saved.md and my_ai_prompts.md

---

## Session 6

1. Update last_chat_saved.md and my_ai_prompts.md
2. Without making edits to the code, can you review the attached screenshots and figure out why the work-order-bars colorful borders are appearing underneath the fixed white panel in the table? Brainstorm ideas and make a recommendation in order from safest/least disruptive to code to the most disruptive to code.
3. I've never heard of the CSS property of isolation. Is this new? What is it's cross browser compatibility?
4. Lets go ahead and go with Option 1.
5. That didn't work. Can we try Option 2?
6. That worked! Create a component called add-work-order-btn. Add to features/timeline folder. This component will appear in the timeline table on hover when the user moves over a blank space on a row. The button has the following styles: width: 113px; height: 38px; border: 1px solid rgba(195, 199, 255, 1); border-radius: 8px; background-color: rgba(101, 112, 255, 0.1). The button will have an aria-label of "Click to add dates for this work order". Above the button will be a tooltip saying "Click to add dates" with the same CSS styles. When a button is clicked it will open the work-order-panel in "create" mode.
7. Every 5 prompts, please update the last_chat_saved.md and my_ai_prompts.md.
8. When I am hovering on the first row (after header) in the table, I can't see the tooltip like I can in the subsequent rows.
9. Adjust the first cell in the table (where Genesis Hardware is) to have a height of 60px
10. Given everything you've seen across the many sessions of working on this app, how would you describe my process
11. For the current-date-indicator, when it is on week or month mode, add padding:2px 8px to the badge
12. add images to assets folder and put all of the contents in assets into assets/images folder
13. I aim to keep the interfaces in a separate file from the features folder and put them in the models/ folder then have them imported into whatever component necessary. Can you investigate the ts files in the features folder and migrate them appropriately? If need be, make new files in the models folder.
14. According to great frontend principles and UI architecture, what is best way to handle an export const COLUMN_WIDTHS in timeline-table.component.ts? Should it stay or be moved into it's own separate file and imported in?
15. Move it to the models folder
16. Please continue
17. How many prompts before it updates my last_chat_saved.md and my_ai_prompts.md files

---

## Session 7

1. Update last_chat_saved.md and my_ai_prompts.md
2. Review the variables in the design tokens partial in the styles folder. Then go through the components folder and apply any hard-coded color value with the exact matching variable. If you come across a hard-coded color value that does not have a matching variable from the tokens partial, make a note of it and summarize those values at the end.
3. Please do the same analysis for the features folder.
4. From the values that you identified from searching through the components folder that did not have a matching tokens, are there any that matches the tokens that you identified from the features folder that did not have a matching token?
5. Add the variables --color-shadow-soft and --color-shadow-border to the _tokens.scss file. Then apply it to the files that you identified that it need.
6. Review the variables in the design tokens partial in the styles folder. Then go through the components folder and features folder. If you come across a hard-coded color value that does not have a matching variable from the tokens partial, make a note of it and summarize those values at the end.
7. In the tokens partial, create a variable for primary button ring shadow called --color-primary-btn-shadow:rgba(86, 89, 255, 1) and another variable for #3133b8 and call it --color-primary-btn-hover. Apply it to button.component.scss.
8. Do the same for the values in form-field.component.scss file.
9. For the value found in work-order-panel.component.scss, is there a way to use the variable --color-grid-bg and still apply it at 50% opacity.
10. yes
11. Please create the variables for the files in the work-order-bar.component.scss and apply it
12. Do it for work-order-form.component.scss
13. Please do the same for timescale-controls.component.scss and timeline-table.component.scss
14. Review the components and features folder. Evaluate all the scss files and look for line-height, font-weight. Look for box shadow values. Before we edit any code, summarize these values in a table so we can later on make variables for them in our tokens partial.
15. Create component agnostic variable names for the line-height and put it in the design tokens file.

---

## Session 8

1. Update last_chat_saved.md and my_ai_prompts.md
2. Create variables for font-weight: 400 and font-weight: 500 and then apply it to the components folder and features folder.
3. For the box shadow values, I only want to focus on the x and y values of that CSS property since I already created color variables. Find similarities on the box-shadow x and y values we collected.
4. What would be considered full layer recipes? Explain it to me without editing the code
5. Review the styles and features folder for the use of the font-family CSS property. Summarize the location at the end.
6. Remove all the declarations in _ngb-datepicker.scss
7. Review the tokens in the tokens file. Now review the other files in the styles/partials folder. Apply any matching hard-coded values with the variables from the tokens file.
8. Update last_chat_saved.md and my_ai_prompts.md

---

## Session 9

1. Create domain and component agnostic variables for them in the design tokens partial. (referring to 7 font-size values from the audit — xs through 2xl)
2. Review my entire app. I want it to be reflective of my values: #1) Separation of Concerns: Keep the logic separate from the UI, #2) Modularity: I want my code to be a plug-and-play system so I want to make sure we are able to pull apart components with minimal effort, and #3) I want my app to not get messy as it grows. Overall, components in the components folder should ultimately be presentational building blocks. Do not edit any code. Just review, evaluate, and summarize.
3. What are the easiest fixes?
4. Yes
5. Update last_chat_saved.md and my_ai_prompts.md

---

## Session 10

1. So now that is done, where does my evaluation of my app sit now?
2. What would it take to fix the 220 magic issue?
3. Search the components, features, and styles folder for border-radius. Summarize your findings and make a recommendation on if we need to create a variable.
4. Given how the app is structured, is it okay for the button.component.ts file to have export type ButtonVariant = 'primary' | 'secondary' in the ts file versus in the models folder.
5. What is the mean of 'reset' = 'button' on line 14 in button.component.ts
6. In form-field.component.ts file, can you add simple one line comments for the methods on line 54, 48, 58? What is the purpose of line 62?
7. Can you add a comment for that above line 65?
8. Add comments to work-order-bar.component.ts for methods on line 25, 29, 33, 37
9. Update last_chat_saved.md to my_ai_prompts.md

---

## Session 11

1. Evaluate sample-data.ts file. Is there any of the helper functions that could be moved to the date.utils.ts file?
2. Add comments on timeline-table.component.ts to 32, 37, 41, 45, 50, 54, 58
3. What is the purpose of 56 on line 66?
4. hard-coded values in a ts file is typically not a good idea. Please remedy this.
5. Update last_chat_saved.md and my_ai_outputs.md
