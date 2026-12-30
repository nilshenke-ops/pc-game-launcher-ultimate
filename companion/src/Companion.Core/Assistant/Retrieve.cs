using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace Pgl.Core.Assistant;

/// <summary>
/// Finding the right place, not just the right page: which words of a question to search for, and which paragraphs of a page answer it.
/// Same logic as web/src/lib/retrieve.ts.
/// </summary>
public static class Retrieve
{
    const RegexOptions Rx = RegexOptions.IgnoreCase | RegexOptions.CultureInvariant;
    public static string Norm(string s) => string.Concat(s.ToLowerInvariant().Normalize(NormalizationForm.FormD).Where(c => CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark)).Replace("ß", "ss");

    /// <summary>Words that say how somebody asks, not what about.</summary>
    static readonly HashSet<string> Filler = ("der die das den dem des ein eine einen einem einer eines und oder aber auch als am an auf aus bei beim bis da dann dabei dafur damit daran darin davon dazu dass doch dort durch er es sie ihr ihn ihm ihre fur gegen hat habe haben hatte ich im in ins ist sind war waren wird werden wurde wurden kann kannst konnen konnte soll sollte muss muss man mehr mein meine meinen meinem meiner mich mir mit nach nicht noch nur ob ohne schon sehr sich so trotz tun um uns unter vom von vor was welche welcher welches welchen welchem wenn wer wie wieviel wieso weshalb warum wann wo woher wohin wir zu zum zur zwischen bitte mal gerade jetzt heute gestern morgen aktuell aktuelle aktuellen aktueller derzeit momentan neu neue neuen neues neueste neuesten neuste neusten news nachrichten nachste nachsten letzte letzten passiert passieren eigentlich genau immer uberhaupt finde finden findet bekomme bekommen bekommt mache machen macht gehe gehen geht komme kommen kommt raus rein lauft laufen brauche brauchen braucht benotige nutze nutzen benutzen besiege besiegen besiegt schaffe schaffen erklar erklare erklaren sag sage zeig zeige gib gibt hilf hilfe helfen empfiehlst empfehlen schnell schneller schnellsten einfach einfachsten leicht am besten gut guter gute besser beste bester bestes besten serie serien folge folgen staffel episode spiel spiele spielen zocken gewonnen gewinnt gewinnen heisst bedeutet bedeutung unterschied alt hoch gross lang breit schwer weit tief teuer viel viele wenig dauert dauer kostet kosten heiss the a an of in on for to is are was how what why when where who which do does i my me can best way get find use").Split(' ').ToHashSet();

    static readonly (Regex q, Regex x)[] Intents =
    {
        (new(@"\b(wo|find\w*|bekomm\w*|farm\w*|where|abbau\w*)\b", Rx), new(@"vorkommen|gewinnung|fundort|h[äa]ufigsten|ebene|schicht|y[ -=]|spawn|locations?|found (in|at|on|near)|obtain|drops?|erh[äa]lt", Rx)),
        (new(@"\b(besieg\w*|t[öo]te\w*|boss\w*|schaff\w*|beat|kill|defeat)\b", Rx), new(@"strateg|weak|schw[äa]ch|resist|phase|dodge|avoid|tactic|taktik|damage|angriff|attack", Rx)),
        (new(@"\b(werkzeug\w*|abbau\w*|tool)\b", Rx), new(@"spitzhacke|pickaxe|werkzeug|abgebaut|tool|mined?", Rx)),
        (new(@"\b(bau\w*|herstell\w*|craft\w*|rezept\w*)\b", Rx), new(@"rezept|recipe|craft|herstell|ingredient|zutat|materials?", Rx)),
        (new(@"\b(wann|erschein\w*|release|kommt)\b", Rx), new(@"erschein|ver[öo]ffentlich|release|launch|termin", Rx)),
        (new(@"\b(wer|aktuell\w*|gerade|derzeit)\b", Rx), new(@"amtierend|derzeit|aktuell|incumbent|current|seit dem", Rx)),
        (new(@"\b(alt|lebenserwartung)\b", Rx), new(@"lebenserwartung|jahre alt|alter|lifespan", Rx)),
    };
    public static int Intent(string question, string text) => Intents.Count(i => i.q.IsMatch(question) && i.x.IsMatch(text));

    /// <summary>The words that matter, in their order: names, things, numbers.</summary>
    public static List<string> Terms(string q, int max = 4)
    {
        var all = Regex.Replace(q, @"(?<!\d)[.,]|[.,](?!\d)|[?!;:()""„“”»«/]", " ").Split(' ', StringSplitOptions.RemoveEmptyEntries).ToList();
        var good = all.Where(w => !Filler.Contains(Norm(w))).ToList();
        if (good.Count <= max) return good.Count > 0 ? good : all.Take(max).ToList();
        double Weight(string w) => (char.IsUpper(w[0]) || char.IsDigit(w[0]) ? 3 : 0) + (w.Any(char.IsDigit) ? 2 : 0) + Math.Min(w.Length, 12) / 6.0;
        var keep = good.OrderByDescending(Weight).Take(max).ToHashSet();
        return good.Where(keep.Contains).Take(max).ToList();
    }

    /// <summary>Searches to try one after the other: all words, then fewer.</summary>
    public static List<string> Tries(IReadOnlyList<string> t)
    {
        var longest = t.OrderByDescending(w => w.Length).ToList();
        return new[] { string.Join(' ', t), t.Count > 2 ? string.Join(' ', t.Where(w => longest.Take(2).Contains(w))) : "", t.Count > 1 ? longest[0] : "" }.Where(x => x.Length > 1).Distinct().ToList();
    }

    static string Stem(string w) { var n = Norm(w); return n.Length > 6 ? n[..^2] : n.Length > 4 ? n[..^1] : n; }
    public static double Matches(string text, IReadOnlyCollection<string> t) { if (t.Count == 0) return 0; var n = Norm(text); return (double)t.Count(w => n.Contains(Stem(w), StringComparison.Ordinal)) / t.Count; }
    /// <summary>1 when a title is exactly the thing asked about.</summary>
    public static int Exact(string title, IReadOnlyCollection<string> t) { var n = Norm(Regex.Replace(Regex.Replace(title, @"\s*\(.*?\)$", ""), @"^\w+:", "")); return t.Any(w => n == Norm(w) || Stem(n) == Stem(w)) || n == Norm(string.Join(' ', t)) ? 1 : 0; }

    /// <summary>The paragraphs of a page that fit the question best, in the order of the page.</summary>
    public static string BestParts(string text, string question, IReadOnlyCollection<string> t, int max = 900)
    {
        var parts = new List<string>(); var head = "";
        foreach (var raw in text.Split('\n'))
        {
            var line = Regex.Replace(raw, @"\s+", " ").Trim(); if (line.Length == 0) continue;
            if (Regex.Match(line, @"^=+\s*(.+?)\s*=+$") is { Success: true } h) { head = h.Groups[1].Value; continue; }
            var s = head.Length > 0 ? head + ": " + line : line; head = "";
            if (parts.Count > 0 && parts[^1].Length + s.Length < 420) parts[^1] += " " + s; else for (var i = 0; i < s.Length; i += 700) parts.Add(s.Substring(i, Math.Min(700, s.Length - i)));
        }
        if (parts.Count == 0) return "";
        var extra = Regex.Split(question, @"[^\p{L}\d]+").Where(w => w.Length > 4 && !t.Contains(w) && !Filler.Contains(Norm(w))).ToList();
        var when = Regex.IsMatch(question, @"^\s*(ab |seit |bis )?wann\b|erschein|release", Rx); var much = Regex.IsMatch(question, @"wie ?viel|wie (hoch|gro|lang|schwer|alt|weit|tief)", Rx);
        double Score(string p, int i) => Matches(p, t) * 3 + Matches(p, extra) * 2 + (when && Regex.IsMatch(p, @"\b(19|20)\d\d\b") ? 1 : 0) + (much && p.Any(char.IsDigit) ? 0.6 : 0) + Math.Min(Intent(question, p), 2) * 1.2 + (i == 0 ? 1.4 : 0);
        var found = new List<(int i, string p)>(); var left = max;
        foreach (var (p, i, s) in parts.Select((p, i) => (p, i, s: Score(p, i))).OrderByDescending(x => x.s).Take(3))
        {
            if (left < 80) break; if (s <= 1.4 && found.Count > 0) continue;
            found.Add((i, p.Length > left ? p[..left] : p)); left -= p.Length;
        }
        return string.Join(" … ", found.OrderBy(x => x.i).Select(x => x.p));
    }

    /// <summary>Plain text of a rendered wiki page: tables, scripts and notes are left out.</summary>
    public static string PlainHtml(string html)
    {
        var s = Regex.Replace(html, @"<(style|script|table|sup|figure|noscript)\b[\s\S]*?</\1>", " ", Rx);
        s = Regex.Replace(s, @"<h([1-4])[^>]*>([\s\S]*?)</h\1>", m => "\n== " + Regex.Replace(m.Groups[2].Value, "<[^>]*>", "").Trim() + " ==\n", Rx);
        s = Regex.Replace(Regex.Replace(s, @"</(p|li|div|dd|dt)>", "\n", Rx), "<[^>]*>", "");
        return Regex.Replace(System.Net.WebUtility.HtmlDecode(s), @"\[edit\]|\[Bearbeiten[^\]]*\]", "", Rx);
    }
}
