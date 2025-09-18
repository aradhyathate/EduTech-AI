import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Flashlight, Zap, Battery, Lightbulb, Cog, Atom, FlaskConical, Wrench, Building } from "lucide-react";

const engineeringSubjects = {
  electrical: {
    name: "Electrical Engineering",
    icon: Zap,
    topics: [
      { id: "ohms-law", name: "Ohm's Law Circuit", description: "Basic DC circuit simulation" },
      { id: "ac-circuit", name: "AC Circuits", description: "Alternating current analysis" },
      { id: "power-systems", name: "Power Systems", description: "Electrical power generation" },
    ]
  },
  mechanical: {
    name: "Mechanical Engineering", 
    icon: Cog,
    topics: [
      { id: "thermodynamics", name: "Thermodynamics", description: "Heat engine cycles" },
      { id: "fluid-dynamics", name: "Fluid Dynamics", description: "Flow visualization" },
      { id: "mechanics", name: "Mechanics", description: "Force and motion analysis" },
    ]
  },
  civil: {
    name: "Civil Engineering",
    icon: Building,
    topics: [
      { id: "structures", name: "Structural Analysis", description: "Beam and truss analysis" },
      { id: "hydraulics", name: "Hydraulics", description: "Water flow systems" },
      { id: "materials", name: "Material Testing", description: "Stress-strain analysis" },
    ]
  },
  chemical: {
    name: "Chemical Engineering",
    icon: FlaskConical,
    topics: [
      { id: "reaction-kinetics", name: "Reaction Kinetics", description: "Chemical reaction rates" },
      { id: "mass-transfer", name: "Mass Transfer", description: "Diffusion processes" },
      { id: "distillation", name: "Distillation", description: "Separation processes" },
    ]
  }
};

// Enhanced Circuit Simulation Component
const CircuitSimulation = () => {
  const [voltage, setVoltage] = useState(9);
  const [resistance, setResistance] = useState(100);
  const canvasRef = useRef(null);

  const current = (voltage / resistance).toFixed(3);
  const power = (voltage * current).toFixed(3);
  const brightness = Math.min(255, (power / 1) * 255);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;
    let animationFrameId;

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);
      
      // Circuit wires
      ctx.strokeStyle = "#6b7280";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(50, 50);
      ctx.lineTo(width - 50, 50);
      ctx.lineTo(width - 50, height - 50);
      ctx.lineTo(50, height - 50);
      ctx.closePath();
      ctx.stroke();

      // Battery
      ctx.fillStyle = "#374151";
      ctx.strokeRect(40, height / 2 - 30, 20, 60);
      ctx.fillRect(45, height / 2 - 25, 10, 50);
      ctx.fillStyle = "#000";
      ctx.font = "12px Arial";
      ctx.fillText("+", 65, height / 2 - 10);
      ctx.fillText("-", 65, height / 2 + 20);
      ctx.fillText(`${voltage}V`, 65, height / 2 + 35);
      
      // Lightbulb (Resistor)
      const bulbX = width - 50;
      const bulbY = height / 2;
      ctx.beginPath();
      ctx.arc(bulbX, bulbY, 25, 0, Math.PI * 2);
      
      // Glowing effect based on power
      if (power > 0.1) {
        const gradient = ctx.createRadialGradient(bulbX, bulbY, 0, bulbX, bulbY, 30);
        gradient.addColorStop(0, `rgba(255, 255, 100, ${Math.min(1, power / 2)})`);
        gradient.addColorStop(1, `rgba(255, 200, 0, ${Math.min(0.5, power / 4)})`);
        ctx.fillStyle = gradient;
      } else {
        ctx.fillStyle = "#f3f4f6";
      }
      
      ctx.fill();
      ctx.strokeStyle = "#374151";
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // Filament
      ctx.strokeStyle = power > 0.1 ? "#ff6b35" : "#9ca3af";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bulbX - 10, bulbY - 10);
      ctx.lineTo(bulbX + 10, bulbY + 10);
      ctx.moveTo(bulbX + 10, bulbY - 10);
      ctx.lineTo(bulbX - 10, bulbY + 10);
      ctx.stroke();
      
      ctx.fillStyle = "#000";
      ctx.font = "10px Arial";
      ctx.fillText(`${resistance}Ω`, bulbX - 15, bulbY + 40);
      
      // Current flow animation (electrons)
      if (current > 0.001) {
        const speed = current * 100;
        const numElectrons = 8;
        const pathLength = (width - 100) * 2 + (height - 100) * 2;
        
        for (let i = 0; i < numElectrons; i++) {
          const offset = (time / 1000 * speed * 50 + (i * pathLength / numElectrons)) % pathLength;
          let x, y;

          if (offset < width - 100) {
            x = 50 + offset;
            y = 50;
          } else if (offset < width - 100 + height - 100) {
            x = width - 50;
            y = 50 + (offset - (width - 100));
          } else if (offset < width - 100 + height - 100 + width - 100) {
            x = (width - 50) - (offset - (width - 100 + height - 100));
            y = height - 50;
          } else {
            x = 50;
            y = (height - 50) - (offset - (width - 100 + height - 100 + width - 100));
          }
          
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fillStyle = "#3b82f6";
          ctx.fill();
        }
      }
      
      animationFrameId = requestAnimationFrame(draw);
    };

    draw(0);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [voltage, resistance, current, power]);

  return (
    <Card className="shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <Zap className="w-6 h-6 text-yellow-500"/>
          Interactive Ohm's Law Circuit
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2">
            <canvas 
              ref={canvasRef} 
              width="400" 
              height="250" 
              className="bg-gray-50 dark:bg-gray-800 rounded-lg w-full border shadow-inner"
            />
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-center">
                <div className="text-2xl font-bold text-blue-600">{voltage} V</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Voltage</div>
              </div>
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg text-center">
                <div className="text-2xl font-bold text-green-600">{current} A</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Current</div>
              </div>
              <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-center">
                <div className="text-2xl font-bold text-purple-600">{power} W</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Power</div>
              </div>
            </div>
          </div>
          
          <div className="space-y-6">
            <div>
              <Label className="flex items-center gap-2 mb-3">
                <Battery className="w-4 h-4"/> 
                Voltage: {voltage} V
              </Label>
              <Slider 
                value={[voltage]} 
                min={1} 
                max={24} 
                step={1} 
                onValueChange={(v) => setVoltage(v[0])}
                className="mb-2"
              />
              <div className="text-xs text-gray-500">Adjust the battery voltage</div>
            </div>
            
            <div>
              <Label className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-4 h-4"/> 
                Resistance: {resistance} Ω
              </Label>
              <Slider 
                value={[resistance]} 
                min={10} 
                max={1000} 
                step={10} 
                onValueChange={(v) => setResistance(v[0])}
                className="mb-2"
              />
              <div className="text-xs text-gray-500">Change the load resistance</div>
            </div>

            <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <h4 className="font-semibold mb-2">Ohm's Law Formula:</h4>
              <div className="space-y-1 text-sm font-mono">
                <div>V = I × R</div>
                <div>I = V ÷ R</div>
                <div>P = V × I</div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Placeholder for other simulations
const PlaceholderSimulation = ({ topic }) => (
  <Card className="shadow-xl">
    <CardHeader>
      <CardTitle className="flex items-center gap-3">
        <Atom className="w-6 h-6 text-blue-500"/>
        {topic.name} Simulation
      </CardTitle>
    </CardHeader>
    <CardContent className="text-center py-12">
      <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
        <Wrench className="w-12 h-12 text-gray-400" />
      </div>
      <h3 className="text-xl font-semibold mb-2">{topic.name}</h3>
      <p className="text-gray-600 dark:text-gray-400 mb-4">{topic.description}</p>
      <p className="text-sm text-blue-600">Coming soon! This advanced simulation is under development.</p>
    </CardContent>
  </Card>
);

export default function Simulations() {
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");

  const renderSimulation = () => {
    if (!selectedSubject || !selectedTopic) return null;
    
    const topic = engineeringSubjects[selectedSubject]?.topics.find(t => t.id === selectedTopic);
    if (!topic) return null;

    // Only Ohm's Law has a full implementation, others show placeholder
    if (topic.id === "ohms-law") {
      return <CircuitSimulation />;
    } else {
      return <PlaceholderSimulation topic={topic} />;
    }
  };

  return (
    <div className="min-h-screen p-4 sm:p-8">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-16 h-16 bg-gradient-to-r from-yellow-500 to-amber-500 rounded-2xl flex items-center justify-center">
              <Flashlight className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold gradient-text">Engineering Simulations</h1>
          </div>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Interactive visualizations to understand complex engineering concepts through hands-on experimentation.
          </p>
        </motion.div>

        {/* Subject and Topic Selection */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Select Engineering Field</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose an engineering discipline" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(engineeringSubjects).map(([key, subject]) => {
                    const Icon = subject.icon;
                    return (
                      <SelectItem key={key} value={key}>
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4" />
                          {subject.name}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Select Topic</CardTitle>
            </CardHeader>
            <CardContent>
              <Select 
                value={selectedTopic} 
                onValueChange={setSelectedTopic}
                disabled={!selectedSubject}
              >
                <SelectTrigger>
                  <SelectValue placeholder={selectedSubject ? "Choose a topic" : "Select field first"} />
                </SelectTrigger>
                <SelectContent>
                  {selectedSubject && engineeringSubjects[selectedSubject]?.topics.map((topic) => (
                    <SelectItem key={topic.id} value={topic.id}>
                      <div>
                        <div className="font-medium">{topic.name}</div>
                        <div className="text-xs text-gray-500">{topic.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>
        
        {/* Simulation Display */}
        <AnimatePresence mode="wait">
          {selectedSubject && selectedTopic ? (
            <motion.div
              key={`${selectedSubject}-${selectedTopic}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              {renderSimulation()}
            </motion.div>
          ) : (
            <motion.div
              key="placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Card className="shadow-lg">
                <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
                    <Flashlight className="w-12 h-12 text-gray-400" />
                  </div>
                  <h3 className="text-2xl font-semibold mb-2">Ready to Explore</h3>
                  <p className="text-gray-600 dark:text-gray-400 max-w-md">
                    Select an engineering field and topic above to start your interactive simulation experience.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Help Text */}
        <div className="mt-12 text-center text-gray-500 text-sm">
          <p>💡 Interactive simulations help you visualize and understand complex engineering principles</p>
          <p className="mt-1">More simulations are being developed across all engineering disciplines</p>
        </div>
      </div>
    </div>
  );
}