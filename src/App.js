// import LightDarkMode from './components/LightDarkMode'

// import './App.css'

// const App = () => <LightDarkMode />

// export default App
import React, {Component} from 'react'
import './App.css'

const holiColors = [
  'red',
  'orange',
  'yellow',
  'green',
  'blue',
  'indigo',
  'violet',
]

class App extends Component {
  state = {
    boxes: [],
    playerX: 40,
    targetColors: [],
    currentIndex: 0,
    score: 0,
    gameOver: false,
    showHoli: false,
  }

  /* ---------------- INIT ---------------- */

  componentDidMount() {
    const targets = this.generateTargetColors()
    this.setState({targetColors: targets})

    window.addEventListener('keydown', this.movePlayer)

    this.spawn = setInterval(this.addBox, 900)
    this.move = setInterval(this.moveBoxes, 60)
  }

  componentWillUnmount() {
    window.removeEventListener('keydown', this.movePlayer)
    clearInterval(this.spawn)
    clearInterval(this.move)
  }

  generateTargetColors = () => {
    const shuffled = [...holiColors].sort(() => 0.5 - Math.random())
    return shuffled.slice(0, 7)
    // [...holiColors]
    // creates a copy of holiColors array (original array will not change)
    // sort(() => 0.5 - Math.random())
    // randomly rearranges (shuffles) the colors
    // shuffled → new array containing colors in random order
    // slice(0, 7)
    // start index = 0 (first element)
    // end index = 7 (not included)
    // returns only first 7 colors from shuffled array
    // function returns 7 random target colors
  }

  /* ---------------- PLAYER MOVE ---------------- */

  movePlayer = e => {
    if (this.state.gameOver || this.state.showHoli) return

    this.setState(prev => {
      if (e.key === 'ArrowLeft') return {playerX: Math.max(prev.playerX - 8, 0)}

      if (e.key === 'ArrowRight')
        return {playerX: Math.min(prev.playerX + 8, 90)}

      return null
    })
  }

  /* ---------------- SPAWN BOX ---------------- */

  addBox = () => {
    if (this.state.gameOver || this.state.showHoli) return

    const newBox = {
      id: Date.now(),
      color: holiColors[Math.floor(Math.random() * holiColors.length)],
      x: Math.random() * 90,
      y: 0,
    }

    this.setState(prev => ({
      boxes: [...prev.boxes, newBox],
    }))
  }

  /* ---------------- MOVE + COLLISION ---------------- */

  moveBoxes = () => {
    this.setState(prev => {
      if (prev.gameOver || prev.showHoli) return null

      let nextIndex = prev.currentIndex
      let gameOver = false

      const updated = prev.boxes
        .map(box => ({...box, y: box.y + 2}))
        .filter(box => {
          const verticalHit = box.y > 88 && box.y < 95
          const horizontalHit = Math.abs(box.x - prev.playerX) < 6

          const caught = verticalHit && horizontalHit

          if (caught) {
            const expectedColor = prev.targetColors[nextIndex]

            if (box.color === expectedColor) {
              nextIndex += 1
            } else {
              gameOver = true
            }
            return false
          }

          return box.y < 100
        })

      /* STOP GAME */
      if (gameOver || nextIndex === 7) {
        clearInterval(this.spawn)
        clearInterval(this.move)
      }

      return {
        boxes: updated,
        currentIndex: nextIndex,
        score: nextIndex,
        gameOver,
        showHoli: nextIndex === 7,
      }
    })
  }

  /* ---------------- RESTART ---------------- */

  restartGame = () => {
    // calls generateTargetColors function
    // targets → gets 7 random target colors
    const targets = this.generateTargetColors()

    // setInterval(this.addBox, 900)
    // spawn → runs addBox function every 900 milliseconds (creates new boxes continuously)
    this.spawn = setInterval(this.addBox, 900)

    // setInterval(this.moveBoxes, 60)
    // move → runs moveBoxes function every 60 milliseconds (moves boxes smoothly)
    this.move = setInterval(this.moveBoxes, 60)

    // reset game state to initial values
    this.setState({
      boxes: [],
      playerX: 40,
      targetColors: targets,
      currentIndex: 0,
      score: 0,
      gameOver: false,
      showHoli: false,
      // boxes → empty array (remove all existing boxes)
      // playerX → reset player position to starting point
      // targetColors → new random colors list
      // currentIndex → start from first target color
      // score → reset score to 0
      // gameOver → game starts again
      // showHoli → hide celebration screen
    })
  }

  /* ---------------- UI ---------------- */

  render() {
    const {
      boxes,
      playerX,
      score,
      targetColors,
      currentIndex,
      gameOver,
      showHoli,
      // boxes → gets boxes array from state
      // playerX → gets player horizontal position value
      // score → gets current player score
      // targetColors → gets target colors list
      // currentIndex → gets current target color index
      // gameOver → gets game status (true/false)
      // showHoli → gets Holi celebration screen status
    } = this.state // this.state → component state object

    return (
      <div className="container">
        <h1>🌈 Holi Color Catcher</h1>

        <p>Progress: {score}/7</p>

        {/* TARGET COLORS */}
        <div className="target-bar">
          {targetColors.map((color, index) => (
            <span
              key={color}
              className={`target-dot ${index === currentIndex ? 'active' : ''}`}
              style={{backgroundColor: color}}
            />
          ))}
        </div>

        {/* GAME AREA */}
        <div className="game">
          {boxes.map(box => (
            <div
              key={box.id}
              className="fall-box"
              style={{
                backgroundColor: box.color,
                left: `${box.x}%`,
                top: `${box.y}%`,
              }}
            />
          ))}

          {/* PLAYER IMAGE */}
          <div className="player" style={{left: `${playerX}%`}}>
            <img
              src="https://res.cloudinary.com/daa0trmzd/image/upload/v1772102950/610ttN7iGbL._SY550__sijk9e.jpg"
              alt="player"
              className="player-img"
            />
          </div>
        </div>

        {/* GAME OVER */}
        {gameOver && (
          <div className="overlay">
            <div className="center-message">
              <h1>❌ GAME OVER</h1>
              <button onClick={this.restartGame}>Restart</button>
            </div>
          </div>
        )}

        {/* WIN SCREEN */}
        {showHoli && (
          <div className="holi-screen">
            <h1>🎉 HAPPY HOLI 🎨</h1>
            <p>Let colors fill your life with happiness!</p>
            <button onClick={this.restartGame}>Play Again</button>
          </div>
        )}

        <p>Use ⬅️ ➡️ keys to move</p>
      </div>
    )
  }
}

export default App
