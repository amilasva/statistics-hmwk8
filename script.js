// =====================================
// CHART CONFIGURATION
// =====================================

Chart.defaults.font.family = "DM Sans";
Chart.defaults.color = "#707a91";

let llnChart = null;
let cltChart = null;
let bayesChart = null;
let betaChart = null;


// =====================================
// LAW OF LARGE NUMBERS
// =====================================

function runLLN() {

    const p = Number(document.getElementById("llnP").value);
    const n = Number(document.getElementById("llnN").value);

    if (!Number.isFinite(p) || p < 0 || p > 1) {
        alert("Enter a probability between 0 and 1.");
        return;
    }

    let successes = 0;
    const labels = [];
    const averages = [];

    for (let i = 1; i <= n; i++) {

        if (Math.random() < p) {
            successes++;
        }

        if (i === 1 || i % Math.max(1, Math.floor(n / 300)) === 0 || i === n) {

            labels.push(i);
            averages.push(successes / i);
        }
    }

    document.getElementById("llnTheory").textContent =
        p.toFixed(3);

    document.getElementById("llnObserved").textContent =
        (successes / n).toFixed(4);

    document.getElementById("llnError").textContent =
        Math.abs(successes / n - p).toFixed(4);

    const ctx = document.getElementById("llnChart");

    if (llnChart) {
        llnChart.destroy();
    }

    llnChart = new Chart(ctx, {

        type: "line",

        data: {
            labels: labels,

            datasets: [

                {
                    label: "Observed sample mean",
                    data: averages,
                    borderColor: "#7188c1",
                    backgroundColor: "rgba(113,136,193,0.12)",
                    borderWidth: 2,
                    pointRadius: 0,
                    fill: true,
                    tension: 0.15
                },

                {
                    label: "Theoretical probability",
                    data: labels.map(() => p),
                    borderColor: "#cf9b91",
                    borderWidth: 2,
                    borderDash: [7, 5],
                    pointRadius: 0,
                    fill: false
                }

            ]
        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            interaction: {
                intersect: false,
                mode: "index"
            },

            plugins: {
                legend: {
                    position: "bottom"
                },

                title: {
                    display: true,
                    text: "Convergence of the Sample Mean"
                }
            },

            scales: {

                x: {
                    title: {
                        display: true,
                        text: "Number of observations"
                    }
                },

                y: {
                    min: 0,
                    max: 1,

                    title: {
                        display: true,
                        text: "Sample mean"
                    }
                }
            }
        }
    });
}


// =====================================
// CENTRAL LIMIT THEOREM
// =====================================

function runCLT() {

    const n = Number(document.getElementById("cltN").value);
    const reps = Number(document.getElementById("cltReps").value);

    const values = [];

    for (let r = 0; r < reps; r++) {

        let sum = 0;

        for (let i = 0; i < n; i++) {

            // Exponential random variable with mean 1
            const u = Math.random();

            const x = -Math.log(1 - u);

            sum += x;
        }

        // Standardized sample mean
        const z = (sum - n) / Math.sqrt(n);

        values.push(z);
    }

    const bins = 30;
    const min = -4;
    const max = 4;
    const width = (max - min) / bins;

    const histogram = new Array(bins).fill(0);

    values.forEach(value => {

        const index = Math.floor((value - min) / width);

        if (index >= 0 && index < bins) {
            histogram[index]++;
        }
    });

    const labels = [];

    for (let i = 0; i < bins; i++) {
        labels.push((min + (i + 0.5) * width).toFixed(2));
    }

    // Standard normal density
    const normalCurve = labels.map(value => {

        const x = Number(value);

        const density =
            (1 / Math.sqrt(2 * Math.PI)) *
            Math.exp(-0.5 * x * x);

        return density * reps * width;
    });

    const ctx = document.getElementById("cltChart");

    if (cltChart) {
        cltChart.destroy();
    }

    cltChart = new Chart(ctx, {

        type: "bar",

        data: {

            labels: labels,

            datasets: [

                {
                    label: "Empirical distribution",
                    data: histogram,
                    backgroundColor: "rgba(119,144,194,0.55)",
                    borderColor: "#7188c1",
                    borderWidth: 1
                },

                {
                    type: "line",
                    label: "Standard normal density",
                    data: normalCurve,
                    borderColor: "#d49c91",
                    borderWidth: 3,
                    pointRadius: 0,
                    tension: 0.35
                }

            ]
        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom"
                },

                title: {
                    display: true,
                    text: "Central Limit Theorem Simulation"
                }
            },

            scales: {

                x: {
                    title: {
                        display: true,
                        text: "Standardized sample mean"
                    }
                },

                y: {
                    beginAtZero: true,

                    title: {
                        display: true,
                        text: "Frequency"
                    }
                }
            }
        }
    });
}


// =====================================
// BAYES THEOREM CALCULATOR
// =====================================

function calculateBayes() {

    const prior =
        Number(document.getElementById("prior").value) / 100;

    const sensitivity =
        Number(document.getElementById("sensitivity").value) / 100;

    const specificity =
        Number(document.getElementById("specificity").value) / 100;

    if (
        !Number.isFinite(prior) ||
        !Number.isFinite(sensitivity) ||
        !Number.isFinite(specificity) ||
        prior < 0 || prior > 1 ||
        sensitivity < 0 || sensitivity > 1 ||
        specificity < 0 || specificity > 1
    ) {
        alert("Please enter valid percentages between 0 and 100.");
        return;
    }

    const falsePositive = 1 - specificity;

    const numerator = sensitivity * prior;

    const evidence =
        numerator + falsePositive * (1 - prior);

    if (evidence === 0) {
        alert("The posterior probability is undefined for these values.");
        return;
    }

    const posterior = numerator / evidence;

    document.getElementById("posteriorResult").textContent =
        (posterior * 100).toFixed(2) + "%";

    document.getElementById("posteriorText").textContent =
        "Probability that the host is compromised given an alarm.";

    document.getElementById("bayesFormula").textContent =
        `Posterior = (${sensitivity.toFixed(3)} × ${prior.toFixed(3)}) / ${evidence.toFixed(5)} = ${posterior.toFixed(5)}`;

    const ctx = document.getElementById("bayesChart");

    if (bayesChart) {
        bayesChart.destroy();
    }

    bayesChart = new Chart(ctx, {

        type: "doughnut",

        data: {

            labels: [
                "Compromised",
                "Not compromised"
            ],

            datasets: [{

                data: [
                    posterior * 100,
                    (1 - posterior) * 100
                ],

                backgroundColor: [
                    "#8195c8",
                    "#dce3f1"
                ],

                borderWidth: 2,
                borderColor: "#ffffff"

            }]
        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            plugins: {

                legend: {
                    position: "bottom"
                },

                title: {
                    display: true,
                    text: "Posterior Probability After an Alarm"
                }
            }
        }
    });
}


// =====================================
// BETA-BINOMIAL MODEL
// =====================================

// Gamma function approximation for Beta density

function gamma(z) {

    const p = [
        676.5203681218851,
        -1259.1392167224028,
        771.32342877765313,
        -176.61502916214059,
        12.507343278686905,
        -0.13857109526572012,
        9.9843695780195716e-6,
        1.5056327351493116e-7
    ];

    if (z < 0.5) {
        return Math.PI /
            (Math.sin(Math.PI * z) * gamma(1 - z));
    }

    z -= 1;

    let x = 0.99999999999980993;

    for (let i = 0; i < p.length; i++) {
        x += p[i] / (z + i + 1);
    }

    const t = z + p.length - 0.5;

    return Math.sqrt(2 * Math.PI) *
        Math.pow(t, z + 0.5) *
        Math.exp(-t) *
        x;
}


function betaFunction(a, b) {

    return gamma(a) * gamma(b) / gamma(a + b);
}


function betaDensity(x, a, b) {

    if (x <= 0 || x >= 1) {
        return 0;
    }

    const B = betaFunction(a, b);

    return (
        Math.pow(x, a - 1) *
        Math.pow(1 - x, b - 1)
    ) / B;
}


function calculateBeta() {

    const a = Number(document.getElementById("betaA").value);
    const b = Number(document.getElementById("betaB").value);

    const successes = Number(
        document.getElementById("successes").value
    );

    const failures = Number(
        document.getElementById("failures").value
    );

    if (
        !Number.isFinite(a) ||
        !Number.isFinite(b) ||
        !Number.isFinite(successes) ||
        !Number.isFinite(failures) ||
        a <= 0 || b <= 0 ||
        successes < 0 || failures < 0 ||
        !Number.isInteger(successes) ||
        !Number.isInteger(failures)
    ) {
        alert("Enter positive prior parameters and non-negative integer counts.");
        return;
    }

    const posteriorA = a + successes;
    const posteriorB = b + failures;

    const priorMean = a / (a + b);

    const posteriorMean =
        posteriorA / (posteriorA + posteriorB);

    const total = successes + failures;

    document.getElementById("priorMean").textContent =
        (priorMean * 100).toFixed(2) + "%";

    document.getElementById("betaPosterior").textContent =
        (posteriorMean * 100).toFixed(2) + "%";

    document.getElementById("totalAttempts").textContent =
        total;

    document.getElementById("betaExplanation").textContent =
        `The prior is Beta(${a}, ${b}). After ${successes} successes and ${failures} failures, the posterior becomes Beta(${posteriorA}, ${posteriorB}). Its mean is ${(posteriorMean * 100).toFixed(2)}%.`;

    const labels = [];
    const priorData = [];
    const posteriorData = [];

    for (let i = 1; i < 100; i++) {

        const x = i / 100;

        labels.push(x.toFixed(2));

        priorData.push(betaDensity(x, a, b));

        posteriorData.push(
            betaDensity(x, posteriorA, posteriorB)
        );
    }

    const ctx = document.getElementById("betaChart");

    if (betaChart) {
        betaChart.destroy();
    }

    betaChart = new Chart(ctx, {

        type: "line",

        data: {

            labels: labels,

            datasets: [

                {
                    label: "Prior distribution",
                    data: priorData,
                    borderColor: "#a59bc9",
                    backgroundColor: "rgba(165,155,201,0.10)",
                    borderWidth: 2,
                    pointRadius: 0,
                    fill: false,
                    tension: 0.3
                },

                {
                    label: "Posterior distribution",
                    data: posteriorData,
                    borderColor: "#7188c1",
                    backgroundColor: "rgba(113,136,193,0.12)",
                    borderWidth: 3,
                    pointRadius: 0,
                    fill: false,
                    tension: 0.3
                }

            ]
        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            plugins: {

                legend: {
                    position: "bottom"
                },

                title: {
                    display: true,
                    text: "Prior and Posterior Beta Distributions"
                }
            },

            scales: {

                x: {
                    title: {
                        display: true,
                        text: "Probability parameter θ"
                    }
                },

                y: {
                    beginAtZero: true,

                    title: {
                        display: true,
                        text: "Probability density"
                    }
                }
            }
        }
    });
}


// =====================================
// INITIALIZE INTERACTIVE ELEMENTS
// =====================================

window.addEventListener("DOMContentLoaded", () => {

    runLLN();

    runCLT();

    calculateBayes();

    calculateBeta();

});