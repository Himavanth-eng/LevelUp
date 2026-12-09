const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Student = require("../models/Student");
const College = require("../models/College");

const registerStudent = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      collegeName,
      collegeCode,
      location,
      department,
      semester
    } = req.body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !password ||
      !collegeName?.trim() ||
      !collegeCode?.trim() ||
      !department?.trim() ||
      semester == null
    ) {
      return res.status(400).json({
        message: "Please fill in all required fields."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedCode = collegeCode.trim().toUpperCase();

    const existingStudent = await Student.findOne({
      email: normalizedEmail
    });

    if (existingStudent) {
      return res.status(409).json({
        message: "An account with this email already exists."
      });
    }

    let college = await College.findOne({
      code: normalizedCode
    });

    if (!college) {
      college = await College.create({
        name: collegeName.trim(),
        code: normalizedCode,
        location: location?.trim() || "",
        departments: [department.trim().toUpperCase()]
      });
    } else {
      const knownDepartments = college.departments || [];
      const normalizedDepartment = department.trim().toUpperCase();

      if (!knownDepartments.includes(normalizedDepartment)) {
        college.departments.push(normalizedDepartment);
        await college.save();
      }
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const student = await Student.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      college: college._id,
      department: department.trim().toUpperCase(),
      semester: Number(semester)
    });

    return res.status(201).json({
      message: "Registration successful! Please log in.",
      student: {
        id: student._id,
        name: student.name,
        email: student.email
      }
    });
  } catch (error) {
    console.error("Registration error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "This email or college code is already registered."
      });
    }

    return res.status(500).json({
      message: "Registration failed. Please try again."
    });
  }
};

module.exports = {
    registerStudent
};


const loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        message: "Please enter your email and password."
      });
    }

    const student = await Student.findOne({
      email: email.trim().toLowerCase()
    });

    if (!student) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      student.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing from backend environment.");
      return res.status(500).json({
        message: "Server authentication configuration is missing."
      });
    }

    const token = jwt.sign(
      {
        id: student._id.toString(),
        role: student.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Login successful",
      token
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      message: "An internal error occurred during login."
    });
  }
};

module.exports = {
    registerStudent,
    loginStudent
};