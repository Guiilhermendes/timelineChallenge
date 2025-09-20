# Timeline Component - Airtable Assignment

A modern and responsive React component for visualizing tasks in timeline format, implemented following front-end development best practices.

## 🚀 How to run the project

```bash
# Install dependencies
npm install

# Run in development mode
npm start
```

The application will automatically open in the browser at `http://localhost:1234`.

## ✨ Implemented features

### Core Features
- **Timeline with Lanes**: Task visualization organized in horizontal lanes to optimize space usage
- **Hybrid Lane Algorithm**: Custom algorithm that respects user-defined lane positions while organizing unassigned items efficiently
- **Responsive Timeline**: Adaptive layout for different screen sizes
- **Date Visualization**: Full month names with year markers for temporal orientation
- **Timezone-Safe Date Handling**: Manual date parsing to avoid timezone inconsistencies

### Interactive Features
- **Drag & Drop**: Move items between lanes and dates with real-time visual preview
- **Inline Editing**: Double-click any task name to edit directly on the timeline
- **Zoom Control**: Zoom from 50% to 150% with smooth transitions
- **Lane Preservation**: Items stay in their assigned lanes after drag operations
- **Visual Feedback**: Drop previews, lane highlighting, and smooth animations

### Advanced Features
- **Smart Lane Management**: Items remember their lane positions and resist automatic reorganization
- **Real-time Preview**: See exactly where items will be placed during drag operations

## 🎨 Design Decisions

### Inspirations
- **GitHub Timeline**: For lane structure and temporal organization
- **Gantt Charts**: For visual representation of durations and overlaps
- **Modern Material Design**: For colors, shadows and transitions

### Colors and Visual
- Use of modern gradients for visual differentiation of items
- Accessible and professional color palette
- Smooth animations for better user experience
- Responsive design with breakpoints for mobile and desktop

### UX/UI
- Informative header with easily accessible zoom controls
- Footer with timeline information summary
- Hover effects for immediate visual feedback

## 🏗️ Implementation Architecture

### Components
```
src/
├── Timeline.js          # Main timeline component
├── assignLanes.js       # Lane organization algorithm
├── timelineItems.js     # Sample data
├── index.js            # Application entry point
├── app.css             # Global styles
└── index.html          # HTML template
```

### Technologies Used
- **React 18**: Main framework with modern hooks
- **Parcel**: Bundler for rapid development
- **CSS3**: Modern styles with flexbox and grid
- **JavaScript ES6+**: Modern and functional syntax

### Lane Algorithm
The algorithm uses a hybrid approach:
- **Step 1**: Place items with assigned `laneId` in their designated lanes
- **Step 2**: Use optimized algorithm for unassigned items to find best-fit lanes
- **Step 3**: Sort items within lanes by start date for chronological order
- **Benefits**: Preserves user-defined positions while maintaining optimal organization

### Drag & Drop System
- **Visual Preview**: Real-time drop preview shows exact placement position
- **Lane Detection**: Precise lane targeting based on mouse position
- **Date Calculation**: Converts pixel positions to actual dates considering zoom level
- **State Management**: Updates item positions and lane assignments atomically

## 🧪 How I would test with more time

### Unit Tests
```javascript
// Examples of tests I would implement:
- assignLanes() with different date scenarios
- Timeline item positioning calculation
- Zoom functionality
- Correct component rendering
```

### Integration Tests
- Component interaction
- Responsiveness on different devices
- Performance with large data volumes

### E2E Tests
- Complete user flow
- Zoom and navigation tests
- Cross-browser compatibility

## 🎯 What I liked about my implementation

### Strong Points
1. **Performance**: Use of `useMemo` to optimize heavy calculations
2. **Clean Code**: Well-structured
3. **Responsiveness**: Works perfectly on different devices
4. **Modern Visual**: Attractive and professional interface
5. **Extra Functionality**: Zoom implemented

### Technical Details
- Efficient O(n²) worst-case algorithm for lane organization
- Optimized state management with React hooks
- Well-structured CSS with variables and responsiveness
- Reusable and modular code

## 🔄 What I would change if I were to redo it

### Technical Improvements
1. **TypeScript**: Add typing for greater security
2. **Styled Components**: For better style organization
3. **React Query**: For more robust state management
4. **Virtualization**: For performance with many items
5. **Tests**: Implement complete test suite

### Extra Features
1. **Filters**: By date, status or category
2. **Export**: To PDF or image
3. **Multiple Timelines**: Side-by-side comparison

### Performance
1. **Lazy Loading**: For large datasets
2. **Advanced Memoization**: For complex recalculations
3. **Web Workers**: For heavy processing

## 📊 Project Statistics

- **16 items** organized in **6 lanes**
- **Period**: January to May 2021
- **Zoom**: 50% to 150%
- **Responsive**: Support for mobile, tablet and desktop

## 🔧 What I Would Improve

### Inconsistent Drag Behavior
- **Issue**: Some drag interactions may not feel entirely natural
- **Solution**: Implement smoother drag curves and better visual feedback during drag operations

### Zoom Quality Enhancement  
- **Issue**: Current zoom in/out transitions could be more fluid
- **Solution**: Add easing animations and optimize rendering performance for smoother zoom experience

### Extended Month Display
- **Issue**: Timeline only shows months containing tasks
- **Solution**: Display additional months both forward and backward from the data range for better context and navigation

### Future Enhancements
- **Multi-select**: Allow selecting and moving multiple items simultaneously
- **Task Dependencies**: Visual connections between related tasks
- **Filtering**: Filter tasks by categories, status, or date ranges
- **Export**: Export timeline as PDF or image formats

---