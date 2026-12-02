/*
 * addPapers.js - registers the 2025 and 2026 papers (KCET, NEET, JEE) in MongoDB.
 *
 * HOW TO USE
 *   1. Put the PDF files in the uploads folder, next to the existing papers,
 *      using the SAME file name as the other years but with 2025 / 2026.
 *        e.g.  uploads/kcet_papers/cet_2024.pdf  ->  uploads/kcet_papers/cet_2025.pdf
 *   2. Preview what will happen (changes nothing):   node addPapers.js --dry-run
 *   3. Add them to the database:                      node addPapers.js
 *   4. Commit + push the PDFs so Render can serve them.
 *
 * SAFE BY DESIGN
 *   - Never edits or deletes anything that already exists.
 *   - Copies the URL pattern from your latest existing paper for each exam.
 *   - Only inserts a paper if its PDF file is really on disk (no broken links).
 *   - Running it twice does not create duplicates.
 */
const fs = require("fs");
const path = require("path");

const EXAMS = ["KCET", "NEET", "JEE"];
const YEARS = [2025, 2026];

/* Pure planning logic (no database / disk access of its own, so it is easy to test). */
function planPapers(existing, fileExists, baseDir) {
    const plan = [];

    EXAMS.forEach(function (exam) {
        const mine = existing.filter(function (p) {
            return String(p.exam).toUpperCase() === exam;
        });

        /* the newest existing paper is the template for the URL pattern */
        const template = mine
            .filter(function (p) { return p.pdfUrl && String(p.pdfUrl).indexOf(String(p.year)) !== -1; })
            .sort(function (a, b) { return b.year - a.year; })[0];

        YEARS.forEach(function (year) {
            if (mine.some(function (p) { return Number(p.year) === year; })) {
                plan.push({ exam: exam, year: year, status: "exists" });
                return;
            }
            if (!template) {
                plan.push({ exam: exam, year: year, status: "no-template" });
                return;
            }

            const pdfUrl = String(template.pdfUrl).split(String(template.year)).join(String(year));
            const isRemote = /^https?:\/\//i.test(pdfUrl);
            const diskPath = isRemote
                ? null
                : path.join(baseDir, decodeURIComponent(pdfUrl.split("?")[0]).replace(/^\/+/, ""));

            if (!isRemote && !fileExists(diskPath)) {
                plan.push({ exam: template.exam, year: year, pdfUrl: pdfUrl, diskPath: diskPath, status: "missing-file" });
            } else {
                plan.push({ exam: template.exam, year: year, pdfUrl: pdfUrl, diskPath: diskPath, status: "add" });
            }
        });
    });

    return plan;
}

module.exports = { planPapers: planPapers };

if (require.main === module) {
    require("dotenv").config();
    const mongoose = require("mongoose");
    const Paper = require("./models/Paper");
    const dryRun = process.argv.includes("--dry-run");

    (async function () {
        try {
            await mongoose.connect(process.env.MONGO_URI);
            const existing = await Paper.find().lean();
            const plan = planPapers(existing, fs.existsSync, __dirname);

            let added = 0;
            for (const item of plan) {
                const label = item.exam + " " + item.year;

                if (item.status === "exists") {
                    console.log("  already in database : " + label);
                } else if (item.status === "no-template") {
                    console.log("  SKIPPED " + label + " : no existing " + item.exam + " paper to copy the URL pattern from");
                } else if (item.status === "missing-file") {
                    console.log("  WAITING " + label + " : put the PDF at -> " + item.diskPath);
                } else if (dryRun) {
                    console.log("  would add           : " + label + "  ->  " + item.pdfUrl);
                } else {
                    await Paper.create({ exam: item.exam, year: item.year, pdfUrl: item.pdfUrl });
                    added++;
                    console.log("  added               : " + label + "  ->  " + item.pdfUrl);
                }
            }

            console.log(dryRun ? "\nDry run finished - nothing was changed." : "\nDone. " + added + " paper(s) added.");
        } catch (err) {
            console.error("Error:", err.message);
            process.exitCode = 1;
        } finally {
            await mongoose.disconnect();
        }
    })();
}
