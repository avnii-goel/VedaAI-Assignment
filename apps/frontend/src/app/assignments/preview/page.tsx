"use client";

import { Download } from "lucide-react";
import Link from "next/link";

export default function AssignmentPreviewPage() {
  return (
    <div className="max-w-4xl mx-auto pb-24">
      {/* Dark Header Banner */}
      <div className="bg-primary-dark rounded-[32px] md:rounded-[40px] p-6 md:p-8 mb-4 md:-mb-12 relative z-10 mx-4 md:mx-0 shadow-lg">
        <p className="text-white font-medium text-sm md:text-base leading-relaxed mb-6 max-w-3xl">
          Certainly, Lakshya! Here are customized Question Paper for your CBSE
          Grade 8 Science classes on the NCERT chapters:
        </p>
        <button className="bg-white hover:bg-gray-100 text-text-main px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 transition-colors">
          <Download className="w-4 h-4" />
          <span className="hidden md:inline">Download as PDF</span>
        </button>
      </div>

      {/* Document Content */}
      <div className="bg-white md:rounded-[40px] rounded-3xl p-6 md:p-16 pt-20 md:pt-28 shadow-sm border border-border-subtle text-text-main mx-2 md:mx-0">
        <div className="text-center mb-10">
          <h1 className="text-xl md:text-2xl font-bold mb-2">Delhi Public School, Sector-4, Bokaro</h1>
          <p className="font-bold">Subject: English</p>
          <p className="font-bold">Class: 5th</p>
        </div>

        <div className="flex justify-between text-sm font-bold mb-6">
          <p>Time Allowed: 45 minutes</p>
          <p>Maximum Marks: 20</p>
        </div>

        <p className="text-sm font-bold mb-8">All questions are compulsory unless stated otherwise.</p>

        <div className="text-sm font-bold flex flex-col gap-2 mb-10">
          <p>Name: ______________________</p>
          <p>Roll Number: _________________</p>
          <p>Class: 5th Section: ___________</p>
        </div>

        <h2 className="text-center font-bold text-lg mb-6">Section A</h2>

        <div className="mb-6">
          <h3 className="font-bold text-sm mb-1">Short Answer Questions</h3>
          <p className="text-sm italic text-text-muted mb-6">Attempt all questions. Each question carries 2 marks</p>

          <ol className="list-decimal list-outside ml-5 text-sm space-y-4">
            <li>[Easy] Define electroplating. Explain its purpose. [2 Marks]</li>
            <li>[Moderate] What is the role of a conductor in the process of electrolysis? [2 Marks]</li>
            <li>[Easy] Why does a solution of copper sulfate conduct electricity? [2 Marks]</li>
            <li>[Moderate] Describe one example of the chemical effect of electric current in daily life. [2 Marks]</li>
            <li>[Moderate] Explain why electric current is said to have chemical effects. [2 Marks]</li>
            <li>[Challenging] How is sodium hydroxide prepared during the electrolysis of brine? Write the chemical reaction involved. [2 Marks]</li>
            <li>[Challenging] What happens at the cathode and anode during the electrolysis of water? Name the gases evolved. [2 Marks]</li>
            <li>[Easy] Mention the type of current used in electroplating and justify why it is used. [2 Marks]</li>
            <li>[Moderate] What is the importance of electric current in the field of metallurgy? [2 Marks]</li>
            <li>[Challenging] Explain with a chemical equation how copper is deposited during the electroplating of an object. [2 Marks]</li>
          </ol>
        </div>

        <p className="font-bold text-sm mb-8">End of Question Paper</p>

        <div>
          <h3 className="font-bold text-sm mb-4">Answer Key:</h3>
          <ol className="list-decimal list-outside ml-5 text-sm space-y-4 text-text-muted">
            <li>Electroplating is the process of depositing a thin layer of metal on the surface of another metal using electric current. Its purpose is to prevent corrosion, improve appearance, or increase thickness.</li>
            <li>A conductor allows the flow of electric current, causing ions in the electrolyte to move and enabling chemical changes at electrodes.</li>
            <li>Copper sulfate solution contains free copper and sulfate ions which carry electric charge, thus conducting electricity.</li>
            <li>An example is the electroplating of silver on jewelry to prevent tarnishing.</li>
            <li>Electric current causes the movement of ions leading to chemical changes at the electrodes, hence it shows chemical effects.</li>
            <li>
              Sodium hydroxide is formed at the cathode during brine electrolysis as water gains electrons:<br/>
              2H2O + 2e- → H2 + 2OH-<br/>
              Na+ + OH- → NaOH (in solution)
            </li>
            <li>At the cathode: water is reduced to hydrogen gas and hydroxide ions. At the anode: water is oxidized to oxygen gas and hydrogen ions.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
