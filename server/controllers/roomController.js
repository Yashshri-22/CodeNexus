const { v4: uuidv4 } = require("uuid");
const { VM } = require("vm2");
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");
const Room = require("../models/Room");

// ─── Helpers ────────────────────────────────────────────────────────────────

const checkCommand = (cmd) => {
  try {
    execSync(`${cmd} --version`, { stdio: "pipe", timeout: 3000 });
    return true;
  } catch (_) {
    return false;
  }
};

const runWithTempFile = (code, filename, commandFn) => {
  const filePath = path.join(os.tmpdir(), filename);
  try {
    fs.writeFileSync(filePath, code);
    const stdout = execSync(commandFn(filePath), {
      timeout: 10000,
      stdio: ["pipe", "pipe", "pipe"],
    });
    return { output: stdout.toString() || "(no output)", error: "" };
  } catch (err) {
    return {
      output: err.stdout?.toString() || "",
      error: err.stderr?.toString() || err.message,
    };
  } finally {
    try { fs.unlinkSync(filePath); } catch (_) {}
  }
};

const compileAndRun = (code, srcName, outName, compileFn, runFn) => {
  const srcPath = path.join(os.tmpdir(), srcName);
  const outPath = path.join(os.tmpdir(), outName);
  try {
    fs.writeFileSync(srcPath, code);
    try {
      execSync(compileFn(srcPath, outPath), {
        timeout: 15000,
        stdio: ["pipe", "pipe", "pipe"],
      });
    } catch (compileErr) {
      return {
        output: "",
        error: `Compilation Error:\n${compileErr.stderr?.toString() || compileErr.message}`,
      };
    }
    try {
      const stdout = execSync(runFn(outPath), {
        timeout: 10000,
        stdio: ["pipe", "pipe", "pipe"],
      });
      return { output: stdout.toString() || "(no output)", error: "" };
    } catch (runErr) {
      return {
        output: runErr.stdout?.toString() || "",
        error: runErr.stderr?.toString() || runErr.message,
      };
    }
  } finally {
    try { fs.unlinkSync(srcPath); } catch (_) {}
    try { fs.unlinkSync(outPath); } catch (_) {}
  }
};

// ─── Route Handlers ─────────────────────────────────────────────────────────

const createRoom = async (req, res) => {
  try {
    const { name, language = "javascript", isPrivate = false } = req.body;
    if (!name) return res.status(400).json({ message: "Room name is required" });
    const roomId = uuidv4().slice(0, 8).toUpperCase();
    const room = await Room.create({ roomId, name, createdBy: req.user.id, language, isPrivate });
    res.status(201).json({
      message: "Room created successfully",
      room: { roomId: room.roomId, name: room.name, language: room.language, isPrivate: room.isPrivate, createdAt: room.createdAt },
    });
  } catch (err) {
    console.error("createRoom error:", err);
    res.status(500).json({ message: "Server error creating room" });
  }
};

const getRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const room = await Room.findOne({ roomId }).populate("createdBy", "username");
    if (!room) return res.status(404).json({ message: "Room not found" });
    res.json({ room });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

const getUserRooms = async (req, res) => {
  try {
    const rooms = await Room.find({ createdBy: req.user.id })
      .select("roomId name language createdAt updatedAt")
      .sort({ updatedAt: -1 });
    res.json({ rooms });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

const executeCode = async (req, res) => {
  const { code, language = "javascript" } = req.body;
  if (!code) return res.status(400).json({ message: "No code provided" });

  let output = "";
  let error = "";
  const ts = Date.now();
  const isWin = process.platform === "win32";

  try {
    // ── JavaScript ────────────────────────────────────────────────────────
    if (language === "javascript") {
      const logs = [];
      const vm = new VM({
        timeout: 5000,
        sandbox: {
          console: {
            log: (...args) => logs.push(args.map(String).join(" ")),
            error: (...args) => logs.push("ERROR: " + args.map(String).join(" ")),
            warn: (...args) => logs.push("WARN: " + args.map(String).join(" ")),
          },
          Math, JSON, parseInt, parseFloat, isNaN, isFinite,
          String, Number, Boolean, Array, Object, Date, RegExp, Error,
        },
      });
      vm.run(code);
      output = logs.join("\n") || "(no output)";

    // ── Python ────────────────────────────────────────────────────────────
    } else if (language === "python") {
      const pythonCmd = checkCommand("python3") ? "python3"
        : checkCommand("python") ? "python"
        : null;
      if (!pythonCmd) {
        error = "Python is not installed or not in PATH.\nInstall from: https://python.org\nWindows: check 'Add Python to PATH' during install.\nThen restart your terminal and the server.";
      } else {
        const result = runWithTempFile(code, `cn_${ts}.py`, (f) => `${pythonCmd} "${f}"`);
        output = result.output;
        error = result.error;
      }

    // ── C++ ───────────────────────────────────────────────────────────────
    } else if (language === "cpp") {
      if (!checkCommand("g++")) {
        error = isWin
          ? "g++ not found.\nWindows: Install MinGW-w64 → https://www.mingw-w64.org\nOr via MSYS2: pacman -S mingw-w64-x86_64-gcc\nThen restart your terminal and the server."
          : "g++ not found.\nLinux: sudo apt install g++\nmacOS: xcode-select --install";
      } else {
        const outName = `cn_${ts}${isWin ? ".exe" : ".out"}`;
        const result = compileAndRun(
          code, `cn_${ts}.cpp`, outName,
          (src, out) => `g++ "${src}" -o "${out}"`,
          (out) => `"${out}"`
        );
        output = result.output;
        error = result.error;
      }

    // ── C ─────────────────────────────────────────────────────────────────
    } else if (language === "c") {
      if (!checkCommand("gcc")) {
        error = isWin
          ? "gcc not found.\nWindows: Install MinGW-w64 → https://www.mingw-w64.org\nOr via MSYS2: pacman -S mingw-w64-x86_64-gcc\nThen restart your terminal and the server."
          : "gcc not found.\nLinux: sudo apt install gcc\nmacOS: xcode-select --install";
      } else {
        const outName = `cn_${ts}${isWin ? ".exe" : ".out"}`;
        const result = compileAndRun(
          code, `cn_${ts}.c`, outName,
          (src, out) => `gcc "${src}" -o "${out}"`,
          (out) => `"${out}"`
        );
        output = result.output;
        error = result.error;
      }

    // ── Java ──────────────────────────────────────────────────────────────
    } else if (language === "java") {
      if (!checkCommand("javac")) {
        error = "Java JDK not found.\nInstall from: https://adoptium.net (free Temurin JDK)\nThen restart your terminal and the server.";
      } else {
        const classMatch = code.match(/public\s+class\s+(\w+)/);
        const className = classMatch ? classMatch[1] : "Main";
        const tmpDir = path.join(os.tmpdir(), `cn_java_${ts}`);
        try {
          fs.mkdirSync(tmpDir, { recursive: true });
          const srcPath = path.join(tmpDir, `${className}.java`);
          fs.writeFileSync(srcPath, code);
          try {
            execSync(`javac "${srcPath}"`, { timeout: 15000, stdio: ["pipe", "pipe", "pipe"], cwd: tmpDir });
          } catch (compileErr) {
            error = `Compilation Error:\n${compileErr.stderr?.toString() || compileErr.message}`;
            return res.json({ output: "", success: false, language, executedAt: new Date() });
          }
          try {
            const stdout = execSync(`java -cp "${tmpDir}" ${className}`, {
              timeout: 10000,
              stdio: ["pipe", "pipe", "pipe"],
            });
            output = stdout.toString() || "(no output)";
          } catch (runErr) {
            error = runErr.stderr?.toString() || runErr.message;
          }
        } finally {
          try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
        }
      }

    } else {
      error = `Execution for '${language}' is not supported yet.`;
    }

  } catch (err) {
    error = err.message || "Execution error";
  }

  res.json({
    output: error
      ? `❌ Error:\n${error}${output ? `\n\nStdout:\n${output}` : ""}`
      : output,
    success: !error,
    language,
    executedAt: new Date(),
  });
};

const saveCode = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { code } = req.body;
    const room = await Room.findOneAndUpdate(
      { roomId },
      { currentCode: code, updatedAt: new Date() },
      { new: true }
    );
    if (!room) return res.status(404).json({ message: "Room not found" });
    res.json({ message: "Code saved successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error saving code" });
  }
};

const deleteRoom = async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findOne({ roomId });

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    // Only creator can delete
    if (room.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to delete this room" });
    }

    await Room.deleteOne({ roomId });

    res.json({ message: "Room deleted successfully" });
  } catch (err) {
    console.error("Delete room error:", err);
    res.status(500).json({ message: "Server error deleting room" });
  }
};

module.exports = { createRoom, getRoom, getUserRooms, executeCode, saveCode, deleteRoom };