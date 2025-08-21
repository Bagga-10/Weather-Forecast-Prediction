document.addEventListener("DOMContentLoaded", () => {
  // Real-time clock functionality
  function updateClock() {
    const now = new Date();
    const timeString = now.toLocaleTimeString("en-US", {
      hour12: true,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const clockElement = document.getElementById("current-time");
    if (clockElement) {
      clockElement.textContent = timeString;
    }
  }

  // Update clock every second
  setInterval(updateClock, 1000);
  updateClock(); // Initial call

  const chartElement = document.getElementById("chart");
  if (!chartElement) {
    console.error("Canvas element not found");
    return;
  }
  const ctx = chartElement.getContext("2d");
  const gradient = ctx.createLinearGradient(0, -10, 0, 100);
  gradient.addColorStop(0, "rgba(255, 0, 0, 1)");
  gradient.addColorStop(0, "rgba(136, 255, 0, 1)");

  const forecastItems = document.querySelectorAll(".forecast-item");

  const temps = [];
  const times = [];
  const humidity = [];
  const windDirections = [];
  const windSpeeds = [];

  forecastItems.forEach((item) => {
    const time = item.querySelector(".forecast-time").textContent;
    const temp = item.querySelector(".forecast-temperatureValue").textContent;
    const hum = item.querySelector(".forecast-humidityValue").textContent;
    const windDir =
      item.querySelector(".forecast-windDirection")?.textContent || "0";
    const windSpeed =
      item.querySelector(".forecast-windSpeed")?.textContent || "0";

    if (time && temp && hum) {
      times.push(time);
      temps.push(temp);
      humidity.push(hum);
      windDirections.push(parseFloat(windDir));
      windSpeeds.push(parseFloat(windSpeed));
    }
  });

  //Ensure all values are valid before using them

  if (temps.length === 0 || times.length === 0) {
    console.error("Temp or time values are missing");
    return;
  }
  new Chart(ctx, {
    type: "line",
    data: {
      labels: times,
      datasets: [
        {
          label: "Celsius Degrees",
          data: temps,
          borderColor: "rgb(226, 19, 19)",
          borderColor: gradient,
          fill: true,
          tension: 0.4,
          borderWidth: 3,
          pointBackgroundColor: "rgb(76, 215, 92)",
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          pointRadius: 5,
        },
      ],
    },
    options: {
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        x: {
          display: false,
          grid: {
            drawOnChartArea: false,
          },
        },
        y: {
          display: false,
          grid: {
            drawOnChartArea: false,
          },
        },
      },
      animation: {
        duration: 750,
      },
    },
  });

  // Bar Chart for Humidity
  const barChartElement = document.getElementById("barChart");
  if (!barChartElement) {
    console.error("Bar chart canvas element not found");
    return;
  }
  const barCtx = barChartElement.getContext("2d");
  const barGradient = barCtx.createLinearGradient(0, 0, 0, 200);
  barGradient.addColorStop(0, "rgba(54, 162, 235, 0.8)");
  barGradient.addColorStop(1, "rgba(54, 162, 235, 0.2)");

  new Chart(barCtx, {
    type: "bar",
    data: {
      labels: times,
      datasets: [
        {
          label: "Humidity %",
          data: humidity,
          backgroundColor: barGradient,
          borderColor: "rgba(54, 162, 235, 1)",
          borderWidth: 1,
          borderRadius: 4,
        },
      ],
    },
    options: {
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        x: {
          display: false,
          grid: {
            drawOnChartArea: false,
          },
        },
        y: {
          display: false,
          grid: {
            drawOnChartArea: false,
          },
        },
      },
      animation: {
        duration: 750,
      },
    },
  });

  // Compass Chart for Wind Direction
  const compassElement = document.getElementById("compassChart");
  if (!compassElement) {
    console.error("Compass chart canvas element not found");
    return;
  }

  console.log("Wind directions found:", windDirections);
  console.log("Wind speeds found:", windSpeeds);

  // Check if we have wind data, if not use default values
  const validWindDirections =
    windDirections.length > 0
      ? windDirections
      : [0, 45, 90, 135, 180, 225, 270, 315];

  const compassCtx = compassElement.getContext("2d");

  // Convert wind directions to compass data
  const compassData = validWindDirections.map((direction, index) => ({
    angle: direction,
    speed: windSpeeds[index] || 0,
    time: times[index] || `Time ${index + 1}`,
  }));

  // Calculate wind direction distribution
  const windDistribution = [
    validWindDirections.filter((dir) => dir >= 337.5 || dir < 22.5).length,
    validWindDirections.filter((dir) => dir >= 22.5 && dir < 67.5).length,
    validWindDirections.filter((dir) => dir >= 67.5 && dir < 112.5).length,
    validWindDirections.filter((dir) => dir >= 112.5 && dir < 157.5).length,
    validWindDirections.filter((dir) => dir >= 157.5 && dir < 202.5).length,
    validWindDirections.filter((dir) => dir >= 202.5 && dir < 247.5).length,
    validWindDirections.filter((dir) => dir >= 247.5 && dir < 292.5).length,
    validWindDirections.filter((dir) => dir >= 292.5 && dir < 337.5).length,
  ];

  new Chart(compassCtx, {
    type: "polarArea",
    data: {
      labels: ["N", "NE", "E", "SE", "S", "SW", "W", "NW"],
      datasets: [
        {
          label: "Wind Direction",
          data: windDistribution,
          backgroundColor: [
            "rgba(255, 99, 132, 0.6)", // N - Red
            "rgba(255, 159, 64, 0.6)", // NE - Orange
            "rgba(255, 205, 86, 0.6)", // E - Yellow
            "rgba(75, 192, 192, 0.6)", // SE - Teal
            "rgba(54, 162, 235, 0.6)", // S - Blue
            "rgba(153, 102, 255, 0.6)", // SW - Purple
            "rgba(201, 203, 207, 0.6)", // W - Gray
            "rgba(255, 99, 255, 0.6)", // NW - Pink
          ],
          borderColor: [
            "rgba(255, 99, 132, 1)",
            "rgba(255, 159, 64, 1)",
            "rgba(255, 205, 86, 1)",
            "rgba(75, 192, 192, 1)",
            "rgba(54, 162, 235, 1)",
            "rgba(153, 102, 255, 1)",
            "rgba(201, 203, 207, 1)",
            "rgba(255, 99, 255, 1)",
          ],
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          titleColor: "#fff",
          bodyColor: "#fff",
          borderColor: "rgba(255, 255, 255, 0.3)",
          borderWidth: 1,
          displayColors: true,
          callbacks: {
            title: function (context) {
              return `Wind Direction: ${context[0].label}`;
            },
            label: function (context) {
              const direction = context.label;
              const count = context.raw; // Use context.raw instead of context.parsed
              const total = windDistribution.reduce((a, b) => a + b, 0);
              const percentage =
                total > 0 ? ((count / total) * 100).toFixed(1) : 0;
              return `${direction}: ${count} readings (${percentage}%)`;
            },
            afterLabel: function (context) {
              const total = windDistribution.reduce((a, b) => a + b, 0);
              return `Total samples: ${total}`;
            },
          },
        },
      },
      scales: {
        r: {
          beginAtZero: true,
          grid: {
            color: "rgba(255, 255, 255, 0.3)",
          },
          angleLines: {
            color: "rgba(255, 255, 255, 0.3)",
          },
          pointLabels: {
            color: "rgba(255, 255, 255, 0.9)",
            font: {
              size: 14,
              weight: "bold",
            },
          },
          ticks: {
            display: false,
          },
        },
      },
      animation: {
        duration: 750,
      },
    },
  });

  // Wind Speed Gauge Chart
  const gaugeElement = document.getElementById("windGauge");
  if (!gaugeElement) {
    console.error("Wind gauge canvas element not found");
    return;
  }

  const gaugeCtx = gaugeElement.getContext("2d");
  const maxWindSpeed = 50; // Maximum wind speed for gauge
  const currentWindSpeed = windSpeeds.length > 0 ? Math.max(...windSpeeds) : 0;

  new Chart(gaugeCtx, {
    type: "doughnut",
    data: {
      datasets: [
        {
          data: [currentWindSpeed, maxWindSpeed - currentWindSpeed],
          backgroundColor: [
            currentWindSpeed > 30
              ? "#ff4757"
              : currentWindSpeed > 15
              ? "#ffa502"
              : "#2ed573",
            "rgba(255, 255, 255, 0.1)",
          ],
          borderColor: [
            currentWindSpeed > 30
              ? "#ff3742"
              : currentWindSpeed > 15
              ? "#ff9500"
              : "#20bf6b",
            "rgba(255, 255, 255, 0.2)",
          ],
          borderWidth: 2,
          circumference: 180,
          rotation: 270,
          cutout: "75%",
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              if (context.dataIndex === 0) {
                return `Wind Speed: ${currentWindSpeed.toFixed(1)} km/h`;
              }
              return null;
            },
          },
        },
      },
      animation: {
        duration: 1000,
      },
    },
    plugins: [
      {
        afterDraw: function (chart) {
          const ctx = chart.ctx;
          const centerX = (chart.chartArea.left + chart.chartArea.right) / 2;
          const centerY =
            (chart.chartArea.top + chart.chartArea.bottom) / 2 + 20;

          ctx.save();
          ctx.font = "bold 16px Poppins";
          ctx.fillStyle = "#fff";
          ctx.textAlign = "center";
          ctx.fillText(`${currentWindSpeed.toFixed(1)} km/h`, centerX, centerY);
          ctx.font = "12px Poppins";
          ctx.fillText("Wind Speed", centerX, centerY + 20);
          ctx.restore();
        },
      },
    ],
  });

  // Pressure Line Chart
  const pressureElement = document.getElementById("pressureChart");
  if (pressureElement) {
    const pressureCtx = pressureElement.getContext("2d");

    // Generate sample pressure data (you can replace with real data)
    const pressureData = Array.from(
      { length: 5 },
      (_, i) => 1013 + Math.sin(i * 0.5) * 10 + Math.random() * 5
    );

    const pressureGradient = pressureCtx.createLinearGradient(0, 0, 0, 200);
    pressureGradient.addColorStop(0, "rgba(155, 89, 182, 0.8)");
    pressureGradient.addColorStop(1, "rgba(155, 89, 182, 0.1)");

    new Chart(pressureCtx, {
      type: "line",
      data: {
        labels: times,
        datasets: [
          {
            label: "Pressure (mb)",
            data: pressureData,
            borderColor: "rgba(155, 89, 182, 1)",
            backgroundColor: pressureGradient,
            fill: true,
            tension: 0.4,
            borderWidth: 3,
            pointBackgroundColor: "rgba(155, 89, 182, 1)",
            pointBorderColor: "#fff",
            pointBorderWidth: 2,
            pointRadius: 5,
          },
        ],
      },
      options: {
        plugins: {
          legend: {
            display: false,
          },
        },
        scales: {
          x: {
            display: false,
            grid: {
              drawOnChartArea: false,
            },
          },
          y: {
            display: false,
            grid: {
              drawOnChartArea: false,
            },
          },
        },
        animation: {
          duration: 750,
        },
      },
    });
  }

  // UV Index Gauge Chart
  const uvElement = document.getElementById("uvGauge");
  if (!uvElement) {
    console.error("UV gauge canvas element not found");
  } else {
    console.log("UV gauge element found, creating chart...");

    const uvCtx = uvElement.getContext("2d");

    // Generate realistic UV Index based on time and conditions
    const currentUVIndex = calculateRealisticUVIndex();

    console.log("Generated UV Index:", currentUVIndex);

    // UV Index risk levels and colors
    const getUVRiskLevel = (uvIndex) => {
      if (uvIndex <= 2)
        return { level: "Low", color: "#2ecc71", risk: "Minimal risk" };
      if (uvIndex <= 5)
        return { level: "Moderate", color: "#f39c12", risk: "Some risk" };
      if (uvIndex <= 7)
        return { level: "High", color: "#e67e22", risk: "High risk" };
      if (uvIndex <= 10)
        return { level: "Very High", color: "#e74c3c", risk: "Very high risk" };
      return { level: "Extreme", color: "#9b59b6", risk: "Extreme risk" };
    };

    const uvRisk = getUVRiskLevel(currentUVIndex);
    const maxUVIndex = 12;

    console.log("UV Risk Level:", uvRisk);

    new Chart(uvCtx, {
      type: "doughnut",
      data: {
        datasets: [
          {
            data: [currentUVIndex, maxUVIndex - currentUVIndex],
            backgroundColor: [uvRisk.color, "rgba(255, 255, 255, 0.1)"],
            borderColor: [uvRisk.color, "rgba(255, 255, 255, 0.2)"],
            borderWidth: 2,
            circumference: 180,
            rotation: 270,
            cutout: "75%",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            callbacks: {
              label: function (context) {
                if (context.dataIndex === 0) {
                  return `UV Index: ${currentUVIndex} (${uvRisk.level})`;
                }
                return null;
              },
            },
          },
        },
        animation: {
          duration: 1000,
        },
      },
      plugins: [
        {
          afterDraw: function (chart) {
            const ctx = chart.ctx;
            const centerX = (chart.chartArea.left + chart.chartArea.right) / 2;
            const centerY =
              (chart.chartArea.top + chart.chartArea.bottom) / 2 + 20;

            ctx.save();
            ctx.font = "bold 18px Poppins";
            ctx.fillStyle = "#fff";
            ctx.textAlign = "center";
            ctx.fillText(`${currentUVIndex}`, centerX, centerY);
            ctx.font = "12px Poppins";
            ctx.fillText("UV Index", centerX, centerY + 20);
            ctx.restore();
          },
        },
      ],
    });

    console.log("UV Index chart created successfully!");
  }

  // Function to calculate realistic UV Index based on time and conditions
  function calculateRealisticUVIndex() {
    const now = new Date();
    const hour = now.getHours();
    const month = now.getMonth() + 1; // 1-12

    // Base UV index by time of day (peak at noon)
    let baseUV = 0;
    if (hour >= 6 && hour <= 18) {
      // UV is highest between 10 AM - 2 PM
      const timeFromNoon = Math.abs(12 - hour);
      if (timeFromNoon <= 2) {
        baseUV = 8 - timeFromNoon; // Peak UV 6-8
      } else if (timeFromNoon <= 4) {
        baseUV = 6 - (timeFromNoon - 2); // Moderate UV 2-6
      } else {
        baseUV = Math.max(0, 4 - timeFromNoon); // Low UV
      }
    }

    // Seasonal adjustment (summer = higher UV)
    const seasonalMultiplier =
      month >= 5 && month <= 8
        ? 1.2
        : month >= 3 && month <= 10
        ? 1.0
        : 0.6;

    // Weather condition adjustment (get cloud coverage if available)
    const cloudCoverage =
      parseFloat(document.querySelector(".day-stats__clouds")?.textContent) || 0;
    const cloudReduction =
      cloudCoverage > 50
        ? 0.5
        : cloudCoverage > 25
        ? 0.8
        : 1.0;

    // Calculate final UV index
    let uvIndex = baseUV * seasonalMultiplier * cloudReduction;

    // Add small random variation for realism
    uvIndex += (Math.random() - 0.5) * 1;

    // Ensure it's within valid range (0-12)
    return Math.max(0, Math.min(12, Math.round(uvIndex)));
  }
});
