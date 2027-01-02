import type { CsQuestionEnglishRegistry } from './csQuestionCopyTypes';
export const CS_QUESTION_COPY_UNIT_1: CsQuestionEnglishRegistry = {
    'cs-q-101': {
        question: 'In a modern computer-system hierarchy, which contract sits directly between machine code emitted by a high-level-language compiler and the physical circuits inside a CPU microarchitecture?',
        options: ['Operating-system kernel', 'Instruction Set Architecture (ISA)', 'Graphical user interface (GUI)', 'Dynamic random-access memory (DRAM)'],
        solution: [
            "Locate the abstraction boundary that defines the instructions, registers, and addressing modes visible to compiled software.",
            "Instruction Set Architecture (ISA)",
            "The ISA is the abstract contract between software and the physical CPU implementation."
        ],
        explanation: 'Do not confuse an ISA with one CPU design: different microarchitectures can implement the same software-visible instructions, registers, and memory model.',
        tags: ['System abstraction', 'ISA', 'Hardware-software interface']
    },
    'cs-q-102': {
        question: 'Which statement most accurately compares how a compiler and an interpreter execute programs?',
        options: [
            'An interpreter always compiles the entire program once into an independent .exe file and therefore has the longest startup delay.',
            'A compiled program can run target-ISA machine code without keeping its source compiler resident, so execution is usually faster than direct interpretation.',
            'Python and JavaScript can never use Just-In-Time (JIT) compilation to generate machine code dynamically.',
            'A binary compiled once can run unchanged on both x86 and ARM processors.',
        ],
        solution: [
            "Separate ahead-of-time translation from run-time evaluation, then account for the target ISA.",
            "A compiled program can run target-ISA machine code without keeping its source compiler resident, so execution is usually faster than direct interpretation.",
            "Compiled languages emit a binary for a target ISA during the build, allowing high-throughput, low-latency native execution."
        ],
        explanation: 'Compilation and interpretation are execution strategies rather than fixed properties of a language: a JIT can compile hot code at run time, while an ahead-of-time binary still targets a specific ISA and ABI.',
        tags: ['Compiler', 'Interpreter', 'Execution performance']
    },
    'cs-q-103': {
        question: 'Which statement correctly compares the microarchitecture and control-unit design philosophies of RISC and CISC processors?',
        options: [
            'CISC normally uses hardwired control, fixed-length instructions, and exactly one execution cycle per instruction.',
            'RISC emphasizes fixed-length instructions and simple addressing, commonly uses hardwired control for efficient pipelines, and restricts memory access to Load/Store instructions.',
            'A RISC instruction can read two operands directly from memory, add them, and write the result back to memory in one instruction.',
            'Modern x86 processors execute CISC instructions strictly in order and never translate them into micro-operations.',
        ],
        solution: [
            "Recall the RISC load/store model and the pipeline benefit of regular instruction fields.",
            "RISC emphasizes fixed-length instructions and simple addressing, commonly uses hardwired control for efficient pipelines, and restricts memory access to Load/Store instructions.",
            "Fixed instruction widths, a load/store architecture, and hardwired control make RISC instruction pipelines efficient."
        ],
        explanation: 'RISC does not mean that every instruction completes in one cycle or that RISC is automatically faster; cache misses, branches, and complex operations still determine real performance.',
        tags: ['RISC', 'CISC', 'Hardwired control', 'Load-store architecture']
    },
    'cs-q-104': {
        question: "How does cycle-stealing DMA share a bus with the CPU?",
        options: ["It holds the bus for the entire block.","It transfers one unit per grant and releases the bus.","The CPU copies each word using load and store instructions.","It can transfer only during otherwise idle cycles."],
        solution: ["A DMA grant can postpone a CPU access.","A block transfer holds the bus for a burst. Transparent DMA uses only idle cycles."],
        explanation: "DMA reduces CPU work while still consuming memory bandwidth.",
        tags: ['I/O architecture', 'DMA', 'Cycle stealing', 'System bus']
    },
    'cs-q-105': {
        question: 'Compared with a classic Von Neumann system, what is the defining hardware feature and performance benefit of a Harvard architecture?',
        options: [
            'Instructions and data use separate physical memories and buses, allowing an instruction fetch and a data access in the same clock cycle.',
            'The control unit is removed and software directly drives every circuit.',
            'It can be used only in microcontrollers and has disappeared from high-performance processors.',
            'Its memory is permanently read-only.',
        ],
        solution: [
            "Compare whether instruction traffic and data traffic contend for the same memory path.",
            "Instructions and data use separate physical memories and buses, allowing an instruction fetch and a data access in the same clock cycle.",
            "Physical separation of instruction and data paths permits concurrent fetch and memory access, eliminating that structural conflict."
        ],
        explanation: 'Separate instruction and data paths remove one structural conflict, but they do not eliminate cache misses or contention in shared lower-level caches and memory.',
        tags: ['Computer architecture', 'Harvard architecture', 'Von Neumann bottleneck', 'L1 cache']
    },
    'cs-q-106': {
        question: 'In an out-of-order superscalar CPU, which dependencies does register renaming primarily eliminate?',
        options: [
            'True Read-After-Write (RAW) dependencies, allowing a result to be consumed before it exists',
            'False dependencies caused by limited register names: Write-After-Read (WAR) and Write-After-Write (WAW)',
            'The physical width of a 64-bit register by compressing it to 8 bits',
            'The CPU clock, so every instruction can execute asynchronously',
        ],
        solution: [
            "Distinguish true data flow (RAW) from name reuse (WAR and WAW).",
            "False dependencies caused by limited register names: Write-After-Read (WAR) and Write-After-Write (WAW)",
            "Register renaming assigns dynamic physical tags to remove WAR and WAW name dependencies and expose instruction-level parallelism."
        ],
        explanation: "Renaming cannot remove a true RAW dependency: a consumer still waits for the producer's physical register even though WAR and WAW name conflicts disappear.",
        tags: ['Superscalar', 'Tomasulo', 'Register renaming', 'Out-of-order execution', 'ILP']
    },
    'cs-q-107': {
        question: "In MESI with BusUpgr, how does core A write a shared (S) line?",
        options: [
            'A changes the line to Invalid (I) and abandons the store.',
            "Issue BusUpgr to invalidate other copies, gain ownership and enter M on writing.",
            'A remains Shared, writes memory, and waits for memory to notify the other cores.',
            'The entire CPU pauses for one second.',
        ],
        solution: ["A has the data but lacks exclusive write permission.","Other caches invalidate their copies before A modifies the line."],
        explanation: "This write hit needs a permission upgrade without refetching the line.",
        tags: ['Cache coherence', 'MESI', 'Bus snooping', 'Multicore architecture']
    },
    'cs-q-108': {
        question: "A two-bit counter starts at 11 (strongly taken). What happens after one loop exit compared with a one-bit predictor?",
        options: [
            'It eliminates every data hazard.',
            "It moves to 10 and still predicts taken next time.",
            'It removes the program counter.',
            'It reduces branch latency to zero femtoseconds.',
        ],
        solution: ["States 11 and 10 predict taken. States 01 and 00 predict not taken.","One exit changes 11 to 10 while a one-bit predictor switches direction."],
        explanation: "Two consecutive contrary outcomes flip a strong prediction. One suffices from a weak state.",
        tags: ['Branch prediction', 'Saturating counter', '2-bit counter', 'Control hazard', 'Pipelining']
    },
    'cs-q-109': {
        question: "What is the advantage of an x86-64 load using [Rb + Ri × 4 + 12]?",
        options: ["It checks array bounds automatically.","It folds scaled indexing and addition into the load instruction.","Each array entry must occupy 12 bytes.","It bypasses address translation."],
        solution: ["Incrementing Ri by one advances four bytes. The displacement stays at 12.","For Rb = 1000 and Ri = 3, the effective address is 1000 + 12 + 12 = 1024."],
        explanation: "A single instruction need not complete in one cycle.",
        tags: ['ISA', 'Addressing mode', 'Base-index addressing', 'AGU', 'Microarchitecture']
    },
    'cs-q-110': {
        question: 'How do processors such as Intel Core, AMD Ryzen, and Apple Silicon implement a modified Harvard architecture while using one external DRAM address space?',
        options: [
            'External RAM is unified, but each core separates its L1 instruction cache and L1 data cache with independent access paths.',
            'All caches are removed and every access goes directly to a disk.',
            'Only text instructions may execute; numeric computation is forbidden.',
            'Every program instruction is permanently burned into motherboard ROM.',
        ],
        solution: [
            "Compare the unified external address space with the split first-level cache paths inside a core.",
            "External RAM is unified, but each core separates its L1 instruction cache and L1 data cache with independent access paths.",
            "A modified Harvard CPU combines unified external addressing with separate L1 instruction and data caches for pipeline throughput."
        ],
        explanation: 'A unified address space does not make instruction-cache visibility automatic: self-modifying code may need an architecture-defined I-cache synchronization sequence after data stores.',
        tags: ['Computer architecture', 'Von Neumann architecture', 'Harvard architecture', 'Modified Harvard architecture', 'L1 cache', 'Structural hazard']
    },
    'cs-q-111': {
        question: 'Why do large cc-NUMA or distributed shared-memory systems use directory-based coherence instead of broadcast snooping?',
        options: [
            'Snooping broadcasts every invalidation to all cores, while a directory tracks sharers and sends requests only to nodes that hold the line, scaling toward O(1) or O(K) messages.',
            'Snooping supports only legacy 16-bit software.',
            'A directory requires the computer to contain exactly one CPU core.',
            'A directory disables caches and routes every access through a disk.',
        ],
        solution: [
            "Compare all-core broadcast traffic with targeted messages to a recorded sharer set.",
            "Snooping broadcasts every invalidation to all cores, while a directory tracks sharers and sends requests only to nodes that hold the line, scaling toward O(1) or O(K) messages.",
            "Directory mappings replace global broadcasts with point-to-point coherence messages, avoiding a multicore interconnect broadcast storm."
        ],
        explanation: 'Directory coherence trades broadcast traffic for metadata and lookup cost; invalidating a line held by K sharers can still require K targeted messages.',
        tags: ['Multicore architecture', 'Cache coherence', 'Directory protocol', 'MESI', 'cc-NUMA', 'Broadcast storm']
    },
    'cs-q-112': {
        question: "Why is parallel decoding typically harder for x86 than for fixed-width AArch64 instructions?",
        options: ["The decoder has to identify variable-length instruction boundaries.","Every instruction occupies exactly 15 bytes.","AArch64 has no branches.","Decoding requires executing each instruction first."],
        solution: ["Starting from a known boundary, AArch64 advances four bytes per instruction.","An x86 instruction spans one to fifteen bytes depending on prefixes and operand encoding."],
        explanation: "Fixed width is specific to this comparison. RISC-V with compressed instructions also supports 16-bit encodings.",
        tags: ['ISA', 'CISC', 'RISC', 'Instruction decode', 'x86', 'ARM', 'Microarchitecture']
    },
    'cs-q-113': {
        question: 'How does an out-of-order processor eliminate WAR and WAW false hazards while preserving true RAW dependencies?',
        options: [
            'It maps the small architectural register set onto a larger Physical Register File and allocates a fresh physical register for each write.',
            'It disables out-of-order issue and forces every instruction to execute serially.',
            'It writes every result to a random cache location.',
            'It deletes all write operations from the instruction stream.',
        ],
        solution: [
            "Follow each architectural destination through the rename map to a newly allocated physical register.",
            "It maps the small architectural register set onto a larger Physical Register File and allocates a fresh physical register for each write.",
            "Register renaming removes name reuse, eliminating WAR and WAW false dependencies and releasing more instruction-level parallelism."
        ],
        explanation: 'Allocating a fresh destination is only half the mechanism: the old physical mapping must remain available until retirement so mispredictions and precise exceptions can roll back safely.',
        tags: ['CPU microarchitecture', 'Superscalar', 'Register renaming', 'Physical register file', 'Out-of-order execution', 'ILP', 'False dependency']
    },
    'cs-q-114': {
        question: "Why does TAGE use several tagged history tables?",
        options: ["It captures correlations at different scales and usually favors the longest matching history.","It remembers only the previous outcome.","It always uses the longest table even on a tag miss.","Tags guarantee perfect accuracy."],
        solution: ["Short contexts recur frequently. Longer contexts can distinguish distant patterns.","History lengths grow geometrically. Tags qualify matches and a base predictor can handle a miss."],
        explanation: "Accuracy depends on the workload and implementation.",
        tags: ['CPU microarchitecture', 'Branch prediction', 'TAGE', 'Pipeline', 'Pipeline flush', 'Superscalar']
    },
    'cs-q-115': {
        question: "Why can dark silicon arise when voltage no longer scales with transistor dimensions?",
        options: ["Power and thermal limits can force some circuits to idle or slow down.","Every transistor fails permanently.","Shrinking a circuit forces its supply voltage to zero.","Raising the clock reduces dynamic power."],
        solution: ["Dynamic power depends on switching activity, capacitance, squared voltage and frequency.","Activating all units together may exceed the power budget, so different workloads activate different subsets."],
        explanation: "There is no universal dark silicon percentage.",
        tags: ['Computer architecture', 'Dark silicon', 'Dennard scaling', "Moore's law", 'Power wall', 'DSA', 'Heterogeneous computing']
    },
    'cs-q-116': {
        question: "A store writes bytes 0 through 3. Why might a load of bytes 0 through 7 fail to forward from that store alone?",
        options: ["The load needs four additional bytes.","The starting addresses differ.","A store always clears all registers.","Forwarding works only for unrelated addresses."],
        solution: ["The store buffer can provide the new bytes at addresses 0 through 3.","Bytes 4 through 7 require another source. Hardware may merge data or wait and retry."],
        explanation: "Matching starting addresses do not imply full coverage. Latency varies by implementation.",
        tags: ['CPU microarchitecture', 'STLF', 'Store buffer', 'LSU', 'Memory disambiguation', 'Alignment', 'Out-of-order execution']
    },
};
