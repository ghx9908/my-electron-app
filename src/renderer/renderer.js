const os = require("os")
const platform = os.platform()
const release = os.release()
document.getElementById("platform").append(platform)
document.getElementById("release").append(release)

// const information = document.getElementById("info")
// information.innerText = `本应用正在使用 Chrome (v${versions.chrome()}), Node.js (v${versions.node()}), 和 Electron (v${versions.electron()})`

// const func = async () => {
//   const response = await window.versions.ping()
//   console.log(response)
// }
// func()
