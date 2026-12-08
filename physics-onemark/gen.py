import json

Q = []

def add(unit, q, o, a):
    Q.append({"l": "12-physics-%d" % unit, "q": q, "o": o, "a": a})

# ── Unit 1: Electrostatics ──
add(1, "Two identical point charges of magnitude -q are fixed as shown in the figure below. A third charge +q is placed midway between the two charges at the point P. Suppose this charge +q is displaced a small distance from the point P in the directions indicated by the arrows, in which direction(s) will +q be stable with respect to the displacement?",
    ["A1 and A2", "B1 and B2", "both directions", "No stable"], 1)
add(1, "Which charge configuration produces a uniform electric field?",
    ["point charge", "uniformly charged infinite line", "uniformly charged infinite plane", "uniformly charged spherical shell"], 2)
add(1, "What is the ratio of the charges |q1/q2| for the following electric field line pattern?",
    ["1/5", "25/11", "5", "11/25"], 3)
add(1, "An electric dipole is placed at an alignment angle of 30\u00b0 with an electric field of 2 \u00d7 10\u2075 NC\u207b\u00b9. It experiences a torque equal to 8 N m. The charge on the dipole if the dipole length is 1 cm is",
    ["4 mC", "8 mC", "5 mC", "7 mC"], 1)
add(1, "Four Gaussian surfaces are given below with charges inside each Gaussian surface. Rank the electric flux through each Gaussian surface in increasing order.",
    ["D < C < B < A", "A < B = C < D", "C < A = B < D", "D > C > B > A"], 0)
add(1, "The total electric flux for the following closed surface which is kept inside water is",
    ["80q/\u03b5\u2080", "q/40\u03b5\u2080", "q/80\u03b5\u2080", "q/160\u03b5\u2080"], 1)
add(1, "Two identical conducting balls having positive charges q1 and q2 are separated by a centre to centre distance r. If they are made to touch each other and then separated to the same distance, the force between them will be",
    ["less than before", "same as before", "more than before", "zero"], 2)
add(1, "Rank the electrostatic potential energies for the given system of charges in increasing order.",
    ["1 = 4 < 2 < 3", "2 = 4 < 3 < 1", "2 = 3 < 1 < 4", "3 < 1 < 2 < 4"], 0)
add(1, "An electric field E = 10x \u00ee exists in a certain region of space. Then the potential difference V = Vo - VA, (where Vo is the potential at the origin and VA is the potential at x = 2 m) is",
    ["10 V", "-20 V", "+20 V", "-10 V"], 2)
add(1, "A thin conducting spherical shell of radius R has a charge Q which is uniformly distributed on its surface. The correct plot for electrostatic potential due to this spherical shell is",
    ["V is zero for r < R, then rises to a peak at r = R and falls as 1/r for r > R",
     "V is constant (flat) for r < R, then falls as 1/r for r > R",
     "V rises linearly from 0 to a peak at r = R, then falls linearly to zero",
     "V rises linearly from 0 at the origin to a peak at r = R, then falls as 1/r for r > R"], 1)
add(1, "Two points A and B are maintained at a potential of 7 V and -4 V respectively. The work done in moving 50 electrons from A to B is",
    ["8.80 \u00d7 10\u207b\u00b9\u2077 J", "-8.80 \u00d7 10\u207b\u00b9\u2077 J", "4.40 \u00d7 10\u207b\u00b9\u2077 J", "5.80 \u00d7 10\u207b\u00b9\u2077 J"], 0)
add(1, "If voltage applied on a capacitor is increased from V to 2V, choose the correct conclusion.",
    ["Q remains the same, C is doubled", "Q is doubled, C doubled", "C remains same, Q doubled", "Both Q and C remain same"], 2)
add(1, "A parallel plate capacitor stores a charge Q at a voltage V. Suppose the area of the parallel plate capacitor and the distance between the plates are each doubled then which is the quantity that will change?",
    ["Capacitance", "Charge", "Voltage", "Energy density"], 3)
add(1, "Three capacitors are connected in triangle as shown in the figure. The equivalent capacitance between the points A and C is",
    ["1 \u03bcF", "2 \u03bcF", "3 \u03bcF", "1/4 \u03bcF"], 1)
add(1, "Two metallic spheres of radii 1 cm and 3 cm are given charges of -1 \u00d7 10\u207b\u00b2 C and 5 \u00d7 10\u207b\u00b2 C respectively. If these are connected by a conducting wire, the final charge on the bigger sphere is",
    ["3 \u00d7 10\u207b\u00b2 C", "4 \u00d7 10\u207b\u00b2 C", "1 \u00d7 10\u207b\u00b2 C", "2 \u00d7 10\u207b\u00b2 C"], 0)

# ── Unit 2: Current Electricity ──
add(2, "The following graph shows current versus voltage values of some unknown conductor. What is the resistance of this conductor?",
    ["2 ohm", "4 ohm", "8 ohm", "1 ohm"], 0)
add(2, "A wire of resistance 2 ohms per meter is bent to form a circle of radius 1 m. The equivalent resistance between its two diametrically opposite points, A and B as shown in the figure is",
    ["\u03c0 \u03a9", "\u03c0/2 \u03a9", "2\u03c0 \u03a9", "\u03c0/4 \u03a9"], 0)
add(2, "A toaster operating at 240 V has a resistance of 120 \u03a9. Its power is",
    ["400 W", "2 W", "480 W", "240 W"], 2)
add(2, "A carbon resistor of (47 \u00b1 4.7) k\u03a9 to be marked with rings of different colours for its identification. The colour code sequence will be",
    ["Yellow - Green - Violet - Gold", "Yellow - Violet - Orange - Silver", "Violet - Yellow - Orange - Silver", "Green - Orange - Violet - Gold"], 1)
add(2, "What is the value of resistance of the following resistor?",
    ["100 k\u03a9", "10 k\u03a9", "1 k\u03a9", "1000 k\u03a9"], 0)
add(2, "Two wires A and B with circular cross section are made up of the same material with equal lengths. Suppose RA = 3 RB, then what is the ratio of radius of wire A to that of B?",
    ["3", "\u221a3", "1/\u221a3", "1/3"], 2)
add(2, "A wire connected to a power supply of 230 V has power dissipation P1. Suppose the wire is cut into two equal pieces and connected parallel to the same power supply. In this case power dissipation is P2. The ratio P2/P1 is",
    ["1", "2", "3", "4"], 3)
add(2, "In India electricity is supplied for domestic use at 220 V. It is supplied at 110 V in USA. If the resistance of a 60 W bulb for use in India is R, the resistance of a 60 W bulb for use in USA will be",
    ["R", "2R", "R/4", "R/2"], 2)
add(2, "In a large building, there are 15 bulbs of 40 W, 5 bulbs of 100 W, 5 fans of 80 W and 1 heater of 1 kW are connected. The voltage of electric mains is 220 V. The maximum capacity of the main fuse of the building will be",
    ["14 A", "8 A", "10 A", "12 A"], 3)
add(2, "There is a current of 1.0 A in the circuit shown below. What is the resistance of P?",
    ["1.5 \u03a9", "2.5 \u03a9", "3.5 \u03a9", "4.5 \u03a9"], 2)
add(2, "What is the current drawn out from the battery?",
    ["1 A", "2 A", "3 A", "4 A"], 0)
add(2, "The temperature coefficient of resistance of a wire is 0.00125 per \u00b0C. At 20\u00b0C, its resistance is 1 \u03a9. The resistance of the wire will be 2 \u03a9 at",
    ["800 \u00b0C", "700 \u00b0C", "850 \u00b0C", "820 \u00b0C"], 3)
add(2, "The internal resistance of a 2.1 V cell which gives a current of 0.2 A through a resistance of 10 \u03a9 is",
    ["0.2 \u03a9", "0.5 \u03a9", "0.8 \u03a9", "1.0 \u03a9"], 1)
add(2, "A piece of copper and another of germanium are cooled from room temperature to 80 K. The resistance of",
    ["each of them increases", "each of them decreases", "copper increases and germanium decreases", "copper decreases and germanium increases"], 3)
add(2, "In Joule's heating law, when R and t are constant, if the H is taken along the y axis and I\u00b2 along the x axis, the graph is",
    ["straight line", "parabola", "circle", "ellipse"], 0)

# ── Unit 3: Magnetism and Magnetic Effects of Electric Current ──
add(3, "The magnetic field at the centre O of the following current loop is",
    ["\u03bc\u2080I/4r \u2297 (into the page)", "\u03bc\u2080I/4r \u2299 (out of the page)", "\u03bc\u2080I/2r \u2297 (into the page)", "\u03bc\u2080I/2r \u2299 (out of the page)"], 0)
add(3, "An electron moves in a straight line inside a charged parallel plate capacitor of uniform charge density \u03c3. The time taken by the electron to cross the parallel plate capacitor undeflected when the plates of the capacitor are kept under constant magnetic field of induction B is",
    ["\u03b5\u2080lB/\u03c3", "\u03b5\u2080lB/(\u03c3l)", "\u03b5\u2080lB/(e\u03c3)", "\u03b5\u2080lB/\u03c3"], 3)
add(3, "A particle having mass m and charge q accelerated through a potential difference V. Find the force experienced when it is kept under perpendicular magnetic field B.",
    ["\u221a(2q\u00b3BV/m)", "\u221a(q\u00b3B\u00b2V/2m)", "\u221a(2q\u00b3B\u00b2V/m)", "\u221a(2q\u00b3BV/m\u00b3)"], 2)
add(3, "A circular coil of radius 5 cm and 50 turns carries a current of 3 ampere. The magnetic dipole moment of the coil is nearly",
    ["1.0 A m\u00b2", "1.2 A m\u00b2", "0.5 A m\u00b2", "0.8 A m\u00b2"], 1)
add(3, "A thin insulated wire forms a plane spiral of N = 100 tight turns carrying a current I = 8 mA (milli ampere). The radii of inside and outside turns are a = 50 mm and b = 100 mm respectively. The magnetic induction at the centre of the spiral is",
    ["5 \u03bcT", "7 \u03bcT", "8 \u03bcT", "10 \u03bcT"], 1)
add(3, "Three wires of equal lengths are bent in the form of loops. One of the loops is circle, another is a semi-circle and the third one is a square. They are placed in a uniform magnetic field and same electric current is passed through them. Which of the following loop configuration will experience greater torque?",
    ["circle", "semi-circle", "square", "all of them"], 0)
add(3, "Two identical coils, each with N turns and radius R are placed coaxially at a distance R as shown in the figure. If I is the current passing through the loops in the same direction, then the magnetic field at a point P at a distance of R/2 from the centre of each coil is",
    ["8N\u03bc\u2080I/(\u221a5 R)", "8N\u03bc\u2080I/(5^(3/2) R)", "8N\u03bc\u2080I/(5R)", "4N\u03bc\u2080I/(\u221a5 R)"], 1)
add(3, "A wire of length l carrying a current I along the Y direction is kept in a magnetic field given by B = (\u03b2/\u221a3)(\u00ee + \u0135 + k\u0302) T. The magnitude of Lorentz force acting on the wire is",
    ["\u221a(2/3) \u03b2Il", "\u221a(1/3) \u03b2Il", "\u221a2 \u03b2Il", "\u221a(1/2) \u03b2Il"], 0)
add(3, "A bar magnet of length l and magnetic moment pm is bent in the form of an arc as shown in figure. The new magnetic dipole moment will be",
    ["pm", "3/\u03c0 pm", "2/\u03c0 pm", "1/2 pm"], 1)
add(3, "A non-conducting charged ring carrying a charge of q, mass m and radius r is rotated about its axis with constant angular speed \u03c9. Find the ratio of its magnetic moment with angular momentum is",
    ["q/m", "2q/m", "q/2m", "q/4m"], 2)
add(3, "The BH curve for a ferromagnetic material is shown in the figure. The material is placed inside a long solenoid which contains 1000 turns/cm. The current that should be passed in the solenoid to demagnetize the ferromagnet completely is",
    ["1.00 mA", "1.25 mA", "1.50 mA", "1.75 mA"], 2)
add(3, "Two short bar magnets have magnetic moments 1.20 Am\u00b2 and 1.00 Am\u00b2 respectively. They are kept on a horizontal table parallel to each other with their north poles pointing towards the south. They have a common magnetic equator and are separated by a distance of 20.0 cm. The value of the resultant horizontal magnetic induction at the mid-point O of the line joining their centres is (Horizontal component of Earth's magnetic induction is 3.6 \u00d7 10\u207b\u2075 Wb m\u207b\u00b2)",
    ["3.60 \u00d7 10\u207b\u2075 Wb m\u207b\u00b2", "3.5 \u00d7 10\u207b\u2075 Wb m\u207b\u00b2", "2.56 \u00d7 10\u207b\u2074 Wb m\u207b\u00b2", "2.2 \u00d7 10\u207b\u2074 Wb m\u207b\u00b2"], 2)
add(3, "The vertical component of Earth's magnetic field at a place is equal to the horizontal component. What is the value of angle of dip at this place?",
    ["30\u00b0", "45\u00b0", "60\u00b0", "90\u00b0"], 1)
add(3, "A flat dielectric disc of radius R carries an excess charge on its surface. The surface charge density is \u03c3. The disc rotates about an axis perpendicular to its plane passing through the centre with angular velocity \u03c9. Find the magnitude of the torque on the disc if it is placed in a uniform magnetic field whose strength is B which is directed perpendicular to the axis of rotation",
    ["1/4 \u03c3\u03c9\u03c0BR", "1/4 \u03c3\u03c9\u03c0BR\u00b2", "1/4 \u03c3\u03c9\u03c0BR\u00b3", "1/4 \u03c3\u03c9\u03c0BR\u2074"], 3)
add(3, "The potential energy of magnetic dipole whose dipole moment pm = (-0.5 \u00ee + 0.4 \u0135) Am\u00b2 is kept in uniform magnetic field B = 0.2 \u00ee T is",
    ["-0.1 J", "-0.8 J", "0.1 J", "0.8 J"], 3)

# ── Unit 4: Electromagnetic Induction and Alternating Current ──
add(4, "An electron moves on a straight line path XY as shown in the figure. The coil abcd is adjacent to the path of the electron. What will be the direction of current, if any, induced in the coil?",
    ["The current will reverse its direction as the electron goes past the coil", "No current will be induced", "abcd", "adcb"], 0)
add(4, "A thin semi-circular conducting ring (PQR) of radius r is falling with its plane vertical in a horizontal magnetic field B, as shown in the figure. The potential difference developed across the ring when its speed is v, is",
    ["Zero", "B\u03c0r\u00b2/2 and P is at higher potential", "\u03c0rBv and R is at higher potential", "2rBv and R is at higher potential"], 3)
add(4, "The flux linked with a coil at any instant t is given by \u03a6B = 10t\u00b2 - 50t + 250. The induced emf at t = 3 s is",
    ["-190 V", "-10 V", "10 V", "190 V"], 1)
add(4, "When the current changes from +2 A to -2 A in 0.05 s, an emf of 8 V is induced in a coil. The co-efficient of self-induction of the coil is",
    ["0.2 H", "0.4 H", "0.8 H", "0.1 H"], 3)
add(4, "The current i flowing in a coil varies with time as shown in the figure. The variation of induced emf with time would be",
    ["emf is a constant negative value from 0 to T/4, a constant positive value from T/4 to T/2, then zero",
     "emf rises linearly to a peak at T/4, falls to zero at T/2, then repeats",
     "emf is a constant positive value from 0 to T/2, then a constant negative value from T/2 to T",
     "emf is a constant positive value, then drops to zero, then jumps back to the same positive value"], 0)
add(4, "A circular coil with a cross-sectional area of 4 cm\u00b2 has 10 turns. It is placed at the centre of a long solenoid that has 15 turns/cm and a cross-sectional area of 10 cm\u00b2. The axis of the coil coincides with the axis of the solenoid. What is their mutual inductance?",
    ["7.54 \u03bcH", "8.54 \u03bcH", "9.54 \u03bcH", "10.54 \u03bcH"], 0)
add(4, "In a transformer, the number of turns in the primary and the secondary are 410 and 1230 respectively. If the current in primary is 6 A, then that in the secondary coil is",
    ["2 A", "18 A", "12 A", "1 A"], 0)
add(4, "A step-down transformer reduces the supply voltage from 220 V to 11 V and increase the current from 6 A to 100 A. Then its efficiency is",
    ["1.2", "0.83", "0.12", "0.9"], 1)
add(4, "In an electrical circuit, R, L, C and AC voltage source are all connected in series. When L is removed from the circuit, the phase difference between the voltage and current in the circuit is \u03c0/3. Instead, if C is removed from the circuit, the phase difference is again \u03c0/3. The power factor of the circuit is",
    ["1/2", "1/\u221a2", "1", "\u221a3/2"], 2)
add(4, "In a series RL circuit, the resistance and inductive reactance are the same. Then the phase difference between the voltage and current in the circuit is",
    ["\u03c0/4", "\u03c0/2", "\u03c0/6", "zero"], 0)
add(4, "In a series resonant RLC circuit, the voltage across 100 \u03a9 resistor is 40 V. The resonant frequency \u03c9 is 250 rad/s. If the value of C is 4 \u03bcF, then the voltage across L is",
    ["600 V", "4000 V", "400 V", "1 V"], 2)
add(4, "An inductor 20 mH, a capacitor 50 \u03bcF and a resistor 40 \u03a9 are connected in series across a source of emf V = 10 sin 340 t. The power loss in AC circuit is",
    ["0.76 W", "0.89 W", "0.46 W", "0.67 W"], 2)
add(4, "The instantaneous values of alternating current and voltage in a circuit are i = (1/\u221a2) sin(100\u03c0t) A and V = (1/\u221a2) sin(100\u03c0t + \u03c0/3) V. The average power in watts consumed in the circuit is",
    ["1/4", "\u221a3/4", "1/2", "1/8"], 3)
add(4, "In an oscillating LC circuit, the maximum charge on the capacitor is Q. The charge on the capacitor when the energy is stored equally between the electric and magnetic fields is",
    ["Q/2", "Q/\u221a3", "Q/\u221a2", "Q"], 2)
add(4, "20/\u03c0\u00b2 H inductor is connected to a capacitor of capacitance C. The value of C in order to impart maximum power at 50 Hz is",
    ["50 \u03bcF", "0.5 \u03bcF", "500 \u03bcF", "5 \u03bcF"], 3)

# ── Unit 5: Electromagnetic Waves ──
add(5, "The dimension of 1/(\u03b5\u2080\u03bc\u2080) is",
    ["[L T\u207b\u00b9]", "[L\u00b2 T\u207b\u00b2]", "[L\u207b\u00b9 T]", "[L\u207b\u00b2 T\u00b2]"], 1)
add(5, "If the amplitude of the magnetic field is 3 \u00d7 10\u207b\u2076 T, then amplitude of the electric field for an electromagnetic wave is",
    ["100 V m\u207b\u00b9", "300 V m\u207b\u00b9", "600 V m\u207b\u00b9", "900 V m\u207b\u00b9"], 3)
add(5, "Which of the following electromagnetic radiations is used for viewing objects through fog?",
    ["microwave", "gamma rays", "X-rays", "infrared"], 3)
add(5, "Which of the following is false for electromagnetic waves?",
    ["transverse", "non-mechanical waves", "longitudinal", "produced by accelerating charges"], 2)
add(5, "Consider an oscillator which has a charged particle oscillating about its mean position with a frequency of 300 MHz. The wavelength of electromagnetic waves produced by this oscillator is",
    ["1 m", "10 m", "100 m", "1000 m"], 0)
add(5, "The electric and the magnetic fields, associated with an electromagnetic wave, propagating along negative X axis can be represented by",
    ["E = Eo \u00ee and B = Bo k\u0302", "E = Eo k\u0302 and B = Bo \u0135", "E = Eo \u00ee and B = Bo \u0135", "E = Eo \u0135 and B = Bo \u00ee"], 1)
add(5, "In an electromagnetic wave travelling in free space the rms value of the electric field is 3 V m\u207b\u00b9. The peak value of the magnetic field is",
    ["1.414 \u00d7 10\u207b\u2078 T", "1.0 \u00d7 10\u207b\u2078 T", "2.828 \u00d7 10\u207b\u2078 T", "2.0 \u00d7 10\u207b\u2078 T"], 0)
add(5, "An e.m. wave is propagating in a medium with a velocity v = v \u00ee. The instantaneous oscillating electric field of this e.m. wave is along +y-axis, then the direction of oscillating magnetic field of the e.m. wave will be along",
    ["-y direction", "-x direction", "+z direction", "-z direction"], 2)
add(5, "If the magnetic monopole exists, then which of the Maxwell's equation is to be modified?",
    ["\u222e E\u00b7dA = Q(enclosed)/\u03b5\u2080", "\u222e B\u00b7dA = 0", "\u222e B\u00b7dl = \u03bc\u2080ic + \u03bc\u2080\u03b5\u2080 (d/dt)\u222e E\u00b7dA", "\u222e E\u00b7dl = -d\u03a6B/dt"], 1)
add(5, "Fraunhofer lines are an example of ______ spectrum.",
    ["line emission", "line absorption", "band emission", "band absorption"], 1)
add(5, "Which of the following is an electromagnetic wave?",
    ["\u03b1-rays", "\u03b2-rays", "\u03b3-rays", "all of them"], 2)
add(5, "Which one of them is used to produce a propagating electromagnetic wave?",
    ["an accelerating charge", "a stationary charge", "a charge moving with constant velocity", "an uncharged particle"], 0)
add(5, "If E = Eo sin[10\u2076 x - \u03c9t] be the electric field of a plane electromagnetic wave, the value of \u03c9 is",
    ["0.3 \u00d7 10\u00b9\u2074 rad s\u207b\u00b9", "3 \u00d7 10\u207b\u00b9\u2074 rad s\u207b\u00b9", "0.3 \u00d7 10\u00b9\u2074 rad s\u207b\u00b9", "3 \u00d7 10\u00b9\u2074 rad s\u207b\u00b9"], 3)
add(5, "Which of the following is NOT true for electromagnetic waves?",
    ["it transports energy", "it transports momentum", "it transports angular momentum", "in vacuum, it travels with different speeds which depend on their frequency"], 3)
add(5, "The electric and magnetic fields of an electromagnetic wave are",
    ["in phase and perpendicular to each other", "out of phase and not perpendicular to each other", "in phase and not perpendicular to each other", "out of phase and perpendicular to each other"], 0)

# ── Unit 6: Ray Optics ──
add(6, "The speed of light in an isotropic medium depends on",
    ["its intensity", "its wavelength", "the nature of propagation", "the motion of the source w.r.t medium"], 1)
add(6, "A rod of length 10 cm lies along the principal axis of a concave mirror of focal length 10 cm in such a way that its end closer to the pole is 20 cm away from the mirror. The length of the image is",
    ["2.5 cm", "5 cm", "10 cm", "15 cm"], 1)
add(6, "An object is placed in front of a convex mirror of focal length f. The maximum and minimum distance of an object from the mirror such that the image formed is real and magnified is",
    ["2f and c", "c and \u221e", "f and 0", "None of these"], 3)
add(6, "For light incident from air on a slab of refractive index 2, the maximum possible angle of refraction is",
    ["30\u00b0", "45\u00b0", "60\u00b0", "90\u00b0"], 0)
add(6, "If the velocity and wavelength of light in air is Va and \u03bba and that in water is Vw and \u03bbw, then the refractive index of water is",
    ["Vw/Va", "Va/Vw", "\u03bbw/\u03bba", "Va\u03bba/Vw\u03bbw"], 1)
add(6, "Stars twinkle due to",
    ["reflection", "total internal reflection", "refraction", "polarisation"], 2)
add(6, "When a biconvex lens of glass having refractive index 1.47 is dipped in a liquid, it acts as a plane sheet of glass. This implies that the liquid must have refractive index",
    ["less than one", "less than that of glass", "greater than that of glass", "equal to that of glass"], 3)
add(6, "The radius of curvature of curved surface at a thin planoconvex lens is 10 cm and the refractive index is 1.5. If the plane surface is silvered, then the focal length will be",
    ["5 cm", "10 cm", "15 cm", "20 cm"], 1)
add(6, "An air bubble in glass slab of refractive index 1.5 is 5 cm deep when viewed from one surface and 3 cm deep when viewed from the opposite face. The thickness of the slab is",
    ["8 cm", "10 cm", "12 cm", "16 cm"], 2)
add(6, "A ray of light travelling in a transparent medium of refractive index n falls on a surface separating the medium from air at an angle of incidence of 45\u00b0. The ray can undergo total internal reflection for the following n",
    ["n = 1.25", "n = 1.33", "n = 1.4", "n = 1.5"], 3)

# ── Unit 7: Wave Optics ──
add(7, "A plane glass is placed over various coloured letters (violet, green, yellow, red). The letter which appears to be raised more is",
    ["red", "yellow", "green", "violet"], 3)
add(7, "Two point white dots are 1 mm apart on a black paper. They are viewed by eye of pupil diameter 3 mm approximately. The maximum distance at which these dots can be resolved by the eye is, [take wavelength of light, \u03bb = 500 nm]",
    ["1 m", "5 m", "3 m", "6 m"], 3)
add(7, "In a Young's double-slit experiment, the slit separation is doubled. To maintain the same fringe spacing on the screen, the screen-to-slit distance D must be changed to",
    ["2D", "D/2", "\u221a2 D", "D/\u221a2"], 0)
add(7, "Two coherent monochromatic light beams of intensities I and 4I are superposed. The maximum and minimum possible intensities in the resulting beam are",
    ["5I and I", "5I and 3I", "9I and I", "9I and 3I"], 2)
add(7, "When light is incident on a soap film of thickness 5 \u00d7 10\u207b\u2075 cm, the wavelength of light reflected maximum in the visible region is 5320 \u00c5. Refractive index of the film will be",
    ["1.22", "1.33", "1.51", "1.83"], 1)
add(7, "First diffraction minimum due to a single slit of width 1.0 \u00d7 10\u207b\u2075 cm is at 30\u00b0. Then wavelength of light used is",
    ["400 \u00c5", "500 \u00c5", "600 \u00c5", "700 \u00c5"], 1)
add(7, "A ray of light strikes a glass plate at an angle 60\u00b0. If the reflected and refracted rays are perpendicular to each other, the refractive index of the glass is",
    ["\u221a3", "3/2", "\u221a3/2", "2"], 0)
add(7, "One of the Young's double slits is covered with a glass plate as shown in figure. The position of central maximum will",
    ["get shifted downwards", "get shifted upwards", "will remain the same", "data insufficient to conclude"], 1)
add(7, "Light transmitted by Nicol prism is",
    ["partially polarised", "unpolarised", "plane polarised", "elliptically polarised"], 2)
add(7, "The transverse nature of light is shown in",
    ["interference", "diffraction", "scattering", "polarisation"], 3)

# ── Unit 8: Dual Nature of Radiation and Matter ──
add(8, "The wavelength \u03bbe of an electron and \u03bbp of a photon of same energy E are related by",
    ["\u03bbp \u221d \u03bbe", "\u03bbp \u221d \u221a\u03bbe", "\u03bbp \u221d 1/\u221a\u03bbe", "\u03bbp \u221d \u03bbe\u00b2"], 3)
add(8, "In an electron microscope, the electrons are accelerated by a voltage of 14 kV. If the voltage is changed to 224 kV, then the de Broglie wavelength associated with the electrons would",
    ["increase by 2 times", "decrease by 2 times", "decrease by 4 times", "increase by 4 times"], 2)
add(8, "The wave associated with a moving particle of mass 3 \u00d7 10\u207b\u2076 g has the same wavelength as an electron moving with a velocity 6 \u00d7 10\u2076 m s\u207b\u00b9. The velocity of the particle is",
    ["1.82 \u00d7 10\u207b\u00b9\u2078 m s\u207b\u00b9", "9 \u00d7 10\u207b\u00b2 m s\u207b\u00b9", "3 \u00d7 10\u207b\u00b3\u00b9 m s\u207b\u00b9", "1.82 \u00d7 10\u207b\u00b9\u2075 m s\u207b\u00b9"], 3)
add(8, "When a metallic surface is illuminated with radiation of wavelength \u03bb, the stopping potential is V. If the same surface is illuminated with radiation of wavelength 2\u03bb, the stopping potential is V/4. The threshold wavelength for the metallic surface is",
    ["4\u03bb", "5\u03bb", "5/2 \u03bb", "3\u03bb"], 3)
add(8, "If a light of wavelength 330 nm is incident on a metal with work function 3.55 eV, the electrons are emitted. Then the wavelength of the wave associated with the emitted electron is (Take h = 6.6 \u00d7 10\u207b\u00b3\u2074 Js)",
    ["< 2.75 \u00d7 10\u207b\u2079 m", "\u2265 2.75 \u00d7 10\u207b\u2079 m", "\u2264 2.75 \u00d7 10\u207b\u00b9\u00b2 m", "< 2.5 \u00d7 10\u207b\u00b9\u2070 m"], 3)
add(8, "A photoelectric surface is illuminated successively by monochromatic light of wavelength \u03bb and \u03bb/2. If the maximum kinetic energy of the emitted photoelectrons in the second case is 3 times that in the first case, the work function of the material is",
    ["hc/\u03bb", "2hc/\u03bb", "hc/3\u03bb", "hc/2\u03bb"], 3)
add(8, "In photoelectric emission, a radiation whose frequency is 4 times threshold frequency of a certain metal is incident on the metal. Then the maximum possible velocity of the emitted electron will be",
    ["\u221a(h\u03bd\u2080/m)", "\u221a(6h\u03bd\u2080/m)", "2\u221a(h\u03bd\u2080/m)", "\u221a(h\u03bd\u2080/2m)"], 1)
add(8, "Two radiations with photon energies 0.9 eV and 3.3 eV respectively are falling on a metallic surface successively. If the work function of the metal is 0.6 eV, then the ratio of maximum speeds of emitted electrons in the two cases will be",
    ["1:4", "1:3", "1:1", "1:9"], 1)
add(8, "A light source of wavelength 520 nm emits 1.04 \u00d7 10\u00b9\u2075 photons per second while the second source of 460 nm produces 1.38 \u00d7 10\u00b9\u2075 photons per second. Then the ratio of power of second source to that of first source is",
    ["1.00", "1.02", "1.5", "0.98"], 2)
add(8, "If the mean wavelength of light from sun is taken as 550 nm and its mean power as 3.8 \u00d7 10\u00b2\u2076 W, then the average number of photons received by the human eye per second from sunlight is of the order of",
    ["10\u2074\u2075", "10\u2074\u00b2", "10\u2075\u2074", "10\u2075\u00b9"], 0)
add(8, "The threshold wavelength for a metal surface whose photoelectric work function is 3.313 eV is",
    ["4125 \u00c5", "3750 \u00c5", "6000 \u00c5", "20625 \u00c5"], 1)
add(8, "A light of wavelength 500 nm is incident on a sensitive metal plate of photoelectric work function 1.235 eV. The kinetic energy of the photo electrons emitted is (Take h = 6.6 \u00d7 10\u207b\u00b3\u2074 Js)",
    ["0.58 eV", "2.48 eV", "1.24 eV", "1.16 eV"], 2)
add(8, "Photons of wavelength \u03bb are incident on a metal. The most energetic electrons ejected from the metal are bent into a circular arc of radius R by a perpendicular magnetic field having magnitude B. The work function of the metal is",
    ["hc/\u03bb - me + e\u00b2B\u00b2R\u00b2/2me", "hc/\u03bb + 2me[eBR/2me]\u00b2", "hc/\u03bb - mec\u00b2 - e\u00b2B\u00b2R\u00b2/2me", "hc/\u03bb - 2me[eBR/2me]\u00b2"], 2)
add(8, "The work functions for metals A, B and C are 1.92 eV, 2.0 eV and 5.0 eV respectively. The metal/metals which will emit photoelectrons for a radiation of wavelength 4100 \u00c5 is/are",
    ["A only", "both A and B", "all these metals", "none"], 1)
add(8, "Emission of electrons by the absorption of heat energy is called ______ emission.",
    ["photoelectric", "field", "thermionic", "secondary"], 2)

# ── Unit 9: Atomic and Nuclear Physics ──
add(9, "Suppose an alpha particle accelerated by a potential of V volt is allowed to collide with a nucleus of atomic number Z, then the distance of closest approach of alpha particle to the nucleus is",
    ["14.4 Z/V \u00c5", "14.4 V/Z \u00c5", "1.44 Z/V \u00c5", "1.44 V/Z \u00c5"], 0)
add(9, "In a hydrogen atom, the electron revolving in the fourth orbit has angular momentum equal to",
    ["h", "h/\u03c0", "4h/\u03c0", "2h/\u03c0"], 3)
add(9, "Atomic number of H-like atom with ionization potential 122.4 V for n = 1 is",
    ["1", "2", "3", "4"], 2)
add(9, "The ratio between the first three orbits of hydrogen atom is",
    ["1:2:3", "2:4:6", "1:4:9", "1:3:5"], 2)
add(9, "The charge of cathode rays is",
    ["positive", "negative", "neutral", "not defined"], 1)
add(9, "In J.J. Thomson e/m experiment, a beam of electron is replaced by that of muons (particle with same charge as that of electrons but mass 208 times that of electrons). No deflection condition is achieved only if",
    ["B is increased by 208 times", "B is decreased by 208 times", "B is increased by 14.4 times", "B is decreased by 14.4 times"], 2)
add(9, "The ratio of the wavelengths for the transition from n = 2 to n = 1 in Li++, He+ and H is",
    ["1:2:3", "1:4:9", "3:2:1", "4:9:36"], 3)
add(9, "The electric potential between a proton and an electron is given by V = Vo ln(r/ro), where ro is a constant. Assume that Bohr atom model is applicable to potential, then variation of radius of nth orbit rn with the principal quantum number n is",
    ["rn \u221d 1/n", "rn \u221d n", "rn \u221d 1/n\u00b2", "rn \u221d n\u00b2"], 1)
add(9, "If the nuclear radius of 27Al is 3.6 fermi, the approximate nuclear radius of 64Cu is",
    ["2.4", "1.2", "4.8", "3.6"], 2)
add(9, "The nucleus is approximately spherical in shape. Then the surface area of nucleus having mass number A varies as",
    ["A^(2/3)", "A^(4/3)", "A^(1/3)", "A^(5/3)"], 0)
add(9, "The mass of a 7Li nucleus is 0.042 u less than the sum of the masses of all its nucleons. The binding energy per nucleon of 7Li nucleus is nearly",
    ["46 MeV", "5.6 MeV", "3.9 MeV", "23 MeV"], 1)
add(9, "Mp denotes the mass of the proton and Mn denotes mass of a neutron. A given nucleus of binding energy B, contains Z protons and N neutrons. The mass M(N,Z) of the nucleus is given by (where c is the speed of light)",
    ["M(N,Z) = N Mn + Z Mp - B c\u00b2", "M(N,Z) = N Mn + Z Mp + B c\u00b2", "M(N,Z) = N Mn + Z Mp - B/c\u00b2", "M(N,Z) = N Mn + Z Mp + B/c\u00b2"], 2)
add(9, "A radioactive nucleus (initial mass number A and atomic number Z) emits 2\u03b1 and 2 positrons. The ratio of number of neutrons to that of protons in the final nucleus will be",
    ["(A-Z-4)/(Z-2)", "(A-Z-2)/(Z-6)", "(A-Z-4)/(Z-6)", "(A-Z-12)/(Z-4)"], 1)
add(9, "The half-life period of a radioactive element A is same as the mean life time of another radioactive element B. Initially both have the same number of atoms. Then",
    ["A and B have the same decay rate initially", "A and B decay at the same rate always", "B will decay at faster rate than A", "A will decay at faster rate than B"], 2)
add(9, "A radioactive element has No number of nuclei at t = 0. The number of nuclei remaining after half of a half-life (that is, at time t = 1/2 T1/2) is",
    ["No/2", "No/\u221a2", "No/4", "No/8"], 1)

# ── Unit 10: Electronics and Communication ──
add(10, "The barrier potential of a silicon diode is approximately",
    ["0.7 V", "0.3 V", "2.0 V", "2.2 V"], 0)
add(10, "Doping a semiconductor results in",
    ["the decrease in mobile charge carriers", "the change in chemical properties", "the change in the crystal structure", "the breaking of the covalent bond"], 2)
add(10, "In an unbiased p-n junction, the majority charge carriers (that is, holes) in the p-region diffuse into n-region because of",
    ["the potential difference across the p-n junction", "the higher hole concentration in p-region than that in n-region", "the attraction of free electrons of n-region", "the higher concentration of electrons in the n-region than that in the p-region"], 1)
add(10, "If a positive half-wave rectified voltage is fed to a load resistor, for which part of a cycle there will be current flow through the load?",
    ["0\u00b0-90\u00b0", "90\u00b0-180\u00b0", "0\u00b0-180\u00b0", "0\u00b0-360\u00b0"], 2)
add(10, "The zener diode is primarily used as",
    ["rectifier", "amplifier", "oscillator", "voltage regulator"], 3)
add(10, "The principle based on which a solar cell operates is",
    ["diffusion", "recombination", "photovoltaic action", "carrier flow"], 2)
add(10, "The light emitted in an LED is due to",
    ["recombination of charge carriers", "reflection of light due to lens action", "amplification of light falling at the junction", "large current capacity"], 0)
add(10, "The barrier potential of a p-n junction depends on (i) type of semiconductor material (ii) amount of doping (iii) temperature. Which one of the following is correct?",
    ["(i) and (ii) only", "(ii) only", "(ii) and (iii) only", "(i), (ii) and (iii)"], 3)
add(10, "To obtain sustained oscillation in an oscillator,",
    ["feedback should be positive", "feedback factor must be unity", "phase shift must be 0 or 2\u03c0", "all the above"], 3)
add(10, "If the input to the NOT gate is A = 1011, its output is",
    ["0100", "1000", "1100", "0011"], 0)
add(10, "Which one of the following represents forward bias diode?",
    ["Anode at 0 V, cathode through R to -2 V", "Anode at -4 V, cathode through R to -3 V", "Anode at -2 V, cathode through R to +2 V", "Anode at -3 V, cathode through R to +5 V"], 0)
add(10, "The given electrical network is equivalent to",
    ["AND gate", "OR gate", "NOR gate", "NOT gate"], 2)
add(10, "The output of the following circuit is 1 when the input ABC is",
    ["101", "100", "110", "010"], 0)
add(10, "The variation of frequency of carrier wave with respect to the amplitude of the modulating signal is called",
    ["amplitude modulation", "frequency modulation", "phase modulation", "pulse width modulation"], 1)
add(10, "The frequency range of 3 MHz to 30 MHz is used for",
    ["ground wave propagation", "space wave propagation", "sky wave propagation", "satellite communication"], 2)

# ── Unit 11: Recent Developments in Physics ──
add(11, "The particle size of ZnO material is 30 nm. Based on the dimension it is classified as",
    ["bulk material", "nanomaterial", "soft material", "magnetic material"], 1)
add(11, "Which one of the following is the natural nanomaterial?",
    ["peacock feather", "peacock beak", "grain of sand", "skin of the whale"], 0)
add(11, "The blue print for making ultra durable synthetic material is mimicked from",
    ["lotus leaf", "Morpho butterfly", "parrot fish", "peacock feather"], 2)
add(11, "The method of making nanomaterial by assembling the atoms is called",
    ["top down approach", "bottom up approach", "cross down approach", "diagonal approach"], 1)
add(11, "\u201cSki wax\u201d is an application of nano product in the field of",
    ["medicine", "textile", "sports", "automotive industry"], 2)
add(11, "The materials used in Robotics are",
    ["aluminium and silver", "silver and gold", "copper and gold", "steel and aluminum"], 3)
add(11, "The alloys used for muscle wires in Robots are",
    ["shape memory alloys", "gold copper alloys", "gold silver alloys", "two dimensional alloys"], 0)
add(11, "The technology used for stopping the brain from processing pain is",
    ["precision medicine", "wireless brain sensor", "virtual reality", "radiology"], 2)
add(11, "The particles which give mass to protons and neutrons are",
    ["Higgs particle", "Einstein particle", "nanoparticle", "bulk particle"], 0)
add(11, "The gravitational waves were theoretically proposed by",
    ["Conrad Rontgen", "Marie Curie", "Albert Einstein", "Edward Purcell"], 2)

# ── emit TypeScript ──
def esc(s):
    return s.replace("\\", "\\\\").replace('"', '\\"')

lines = []
lines.append("// Class 12 Physics \u2014 one-mark questions, all 11 units.")
lines.append("// Source: \"Namma Kalvi \u2014 12th Physics One Mark Solutions (English Medium)\"")
lines.append("// (victory R. Saravanan, PG Asst Physics, GBHSS Parangipettai).")
lines.append("// Every question and its four options are transcribed from that PDF, and the")
lines.append("// correct option is the letter printed after \"Answer\" in the PDF's own solution")
lines.append("// for that question. Nothing is invented and no question is added from elsewhere.")
lines.append("// Questions whose options are printed as pictures in the PDF carry a written")
lines.append("// description of each picture, read from the rendered page.")
lines.append("")
lines.append("export type C12PhysicsQuestion = { l: string; q: string; o: [string, string, string, string]; a: number };")
lines.append("")
lines.append("export const C12_PHYSICS_QUESTIONS: C12PhysicsQuestion[] = [")
cur = None
for r in Q:
    u = int(r["l"].split("-")[-1])
    if u != cur:
        cur = u
        lines.append("  // \u2500\u2500 Unit %d \u2500\u2500" % u)
    o = ", ".join('"%s"' % esc(x) for x in r["o"])
    lines.append('  { l: "%s", q: "%s", o: [%s], a: %d },' % (r["l"], esc(r["q"]), o, r["a"]))
lines.append("];")
lines.append("")

open("/workspace/app/shared/questions-c12-physics.ts", "w").write("\n".join(lines))

from collections import Counter
c = Counter(r["l"] for r in Q)
print("total", len(Q))
for k in sorted(c, key=lambda s: int(s.split("-")[-1])):
    print(k, c[k])
