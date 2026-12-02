(function () {
    "use strict";

    function paper(exam, year, label, url, source) {
        return {
            exam: exam,
            year: year,
            label: label,
            url: url,
            source: source,
            sourceName: "Direct PDF",
            featured: true,
            external: true
        };
    }

    window.EXTERNAL_PAPERS = [
        paper(
            "KCET",
            2025,
            "PCM question paper PDF",
            "https://pdf-cdn.examgoal.net/pyq-pdf/paper/jee/kcet/kcet-2025/en-dc958ef95715.pdf",
            "https://pdf.questions.examgoal.com/past-years/year-wise/jee/kcet/kcet-2025"
        ),
        paper(
            "KCET",
            2026,
            "PCM question paper PDF",
            "https://pdf-cdn.examgoal.net/pyq-pdf/paper/jee/kcet/kcet-2026/en-5838151bb979.pdf",
            "https://pdf.questions.examgoal.com/past-years/year-wise/jee/kcet/kcet-2026"
        ),
        paper(
            "NEET",
            2025,
            "Question paper PDF · English",
            "https://pdf-cdn.examgoal.net/pyq-pdf/paper/medical/neet/neet-2025/en-83ce3aedc5a9.pdf",
            "https://pdf.questions.examgoal.com/past-years/year-wise/medical/neet/neet-2025"
        ),
        paper(
            "NEET",
            2026,
            "RE-NEET question paper PDF · English",
            "https://pdf-cdn.examgoal.net/pyq-pdf/paper/medical/neet/re-neet-2026/en-d7df408dba75.pdf",
            "https://pdf.questions.examgoal.com/past-years/year-wise/medical/neet/re-neet-2026"
        ),
        paper(
            "JEE",
            2025,
            "April 8 evening shift · English PDF",
            "https://pdf-cdn.examgoal.net/pyq-pdf/paper/jee/jee-main/jee-main-2025-online-8th-april-evening-shift/en-57daf0b2defa.pdf",
            "https://pdf.questions.examgoal.com/past-years/year-wise/jee/jee-main"
        ),
        paper(
            "JEE",
            2026,
            "April 8 evening shift · English PDF",
            "https://pdf-cdn.examgoal.net/pyq-pdf/paper/jee/jee-main/jee-main-2026-online-8th-april-evening-shift/en-dd5dacf9c0d3.pdf",
            "https://pdf.questions.examgoal.com/past-years/year-wise/jee/jee-main"
        )
    ];
}());
