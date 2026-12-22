>[!proposition] 下鞅的有界停时
>设 $\{X_n\}_{n\ge0}$ 是关于 $\{\mathscr{F}_n\}_{n\ge0}$ 的[[离散鞅#^discrete-martingale|下鞅]]，$N$ 是[[Stopping Times#^d73dbf|停时]]，$\mathbb{P}(N\le K)=1$，其中 $K$ 为非负整数，则
>$$
>\mathbb{E}X_0\le\mathbb{E}X_N\le\mathbb{E}X_K.
>$$

^bounded-submartingale-stop

**Proof**

与[[离散鞅#^stopped-martingale|停止定理]]的证明一样，把 $N$ 前后的增量分开，
$$
\begin{aligned}
X_N-X_0&=\sum_{k=1}^K(X_k-X_{k-1})\mathbb{1}_{\{N\ge k\}},\\
X_K-X_N&=\sum_{k=1}^K(X_k-X_{k-1})\mathbb{1}_{\{N<k\}}.
\end{aligned}
$$
由于 $\{N<k\}=\{N\le k-1\}\in\mathscr{F}_{k-1}$，两个示性函数都关于 $\mathscr{F}_{k-1}$ 可测。又 $\mathbb{E}[X_k-X_{k-1}\mid\mathscr{F}_{k-1}]\ge0$，故两式右边每一项的期望都非负。

**QED**

>[!thm] Doob 极大不等式（Doob's maximal inequality）
>设 $\{X_n\}_{n\ge0}$ 是下鞅，$\overline X_n=\max_{1\le m\le n}X_m^+$。对任意 $\lambda>0$，
>$$
>\lambda\mathbb{P}(\overline X_n\ge\lambda)
>\le\mathbb{E}\!\left[X_n\mathbb{1}_{\{\overline X_n\ge\lambda\}}\right]
>\le\mathbb{E}X_n^+.
>$$
>特别地，$\mathbb{P}(\overline X_n\ge\lambda)\le\mathbb{E}X_n^+/\lambda$。

^doob-maximal

**Proof**

约定 $\inf\varnothing=+\infty$，令
$$
N=\inf\{m\ge1:X_m\ge\lambda\}\wedge n,\qquad A=\{\overline X_n\ge\lambda\}.
$$
在 $A$ 上，$X_N\ge\lambda$。注意到 $X_n$ 可以小于 $\lambda$。

![[Doob极大不等式的首次到达.png]]

对 $1\le k\le n$，
$$
A\cap\{N=k\}
=\{X_1<\lambda,\ldots,X_{k-1}<\lambda,X_k\ge\lambda\}\in\mathscr{F}_k.
$$
这里 $k=n$ 时也要与 $A$ 取交，因为前 $n$ 步一次也没有到达 $\lambda$ 时，同样有 $N=n$。由下鞅的性质，$\mathbb{E}[X_n\mid\mathscr{F}_k]\ge X_k$，于是
$$
\begin{aligned}
\lambda\mathbb{P}(A)
&\le\mathbb{E}[X_N\mathbb{1}_A]
=\sum_{k=1}^n\mathbb{E}[X_k\mathbb{1}_{A\cap\{N=k\}}]\\
&\le\sum_{k=1}^n\mathbb{E}[X_n\mathbb{1}_{A\cap\{N=k\}}]
=\mathbb{E}[X_n\mathbb{1}_A]\le\mathbb{E}X_n^+.
\end{aligned}
$$

**QED**

>[!note] 与 Markov 不等式的比较
>对一个随机变量，$\mathbb{P}(\xi\ge\lambda)\le\mathbb{E}|\xi|/\lambda$。若 $\xi_1,\ldots,\xi_n$ 独立同分布，则
>$$
>\mathbb{P}\!\left(\max_{1\le k\le n}\xi_k\ge\lambda\right)
>=1-\big(\mathbb{P}(\xi_1<\lambda)\big)^n.
>$$
>下鞅的各项一般有相依性。Doob 不等式只用末项 $X_n^+$ 的期望就可以估计前 $n$ 项的最大值。连续时间的情形见[[Continuous-Time Martingales#^bd276e|下鞅的极大不等式]]。

>[!example] 由 Doob 不等式得到[[强大数定律（SLLN）#^kolmogorov-maximal|Kolmogorov 极大不等式]]
>设 $X_1,\ldots,X_n$ 相互独立，$\mathbb{E}X_i=0$，$\mathbb{E}X_i^2=\sigma_i^2<\infty$，$S_i=X_1+\cdots+X_i$。由于 $\{S_i\}$ 是鞅，$\{S_i^2\}$ 是非负下鞅。对 $x>0$，
>$$
>\begin{aligned}
>\mathbb{P}\!\left(\max_{1\le i\le n}|S_i|\ge x\right)
>&=\mathbb{P}\!\left(\max_{1\le i\le n}S_i^2\ge x^2\right)\\
>&\le\frac{\mathbb{E}S_n^2}{x^2}
>=\frac{1}{x^2}\sum_{i=1}^n\sigma_i^2.
>\end{aligned}
>$$

>[!thm] $L^p$-Doob 不等式
>设 $\{X_n\}_{n\ge0}$ 是下鞅，$\overline X_n=\max_{1\le m\le n}X_m^+$，则对 $1<p<\infty$，
>$$
>\mathbb{E}\overline X_n^p\le\left(\frac{p}{p-1}\right)^p\mathbb{E}(X_n^+)^p.
>$$

^doob-lp

**Proof**

设 $\mathbb{E}(X_n^+)^p<\infty$，否则结论显然。取 $M>0$，先考虑 $\overline X_n\wedge M$。当 $0<\lambda\le M$ 时，
$$
\{\overline X_n\wedge M\ge\lambda\}=\{\overline X_n\ge\lambda\}.
$$
当 $\lambda>M$ 时，左边是空集。所以由[[#^doob-maximal|Doob 极大不等式]]，
$$
\lambda\mathbb{P}(\overline X_n\wedge M\ge\lambda)
\le\mathbb{E}\!\left[X_n^+\mathbb{1}_{\{\overline X_n\wedge M\ge\lambda\}}\right].
$$
注意这里只对 $\overline X_n$ 作截断，右边仍是 $X_n^+$。由[[Fubini定理及其应用#^f5a22d|$p$ 阶矩的尾积分公式]]及 Fubini 定理，
$$
\begin{aligned}
\mathbb{E}[(\overline X_n\wedge M)^p]
&=\int_0^\infty p\lambda^{p-1}\mathbb{P}(\overline X_n\wedge M\ge\lambda)\,d\lambda\\
&\le\int_0^\infty p\lambda^{p-2}
\mathbb{E}\!\left[X_n^+\mathbb{1}_{\{\overline X_n\wedge M\ge\lambda\}}\right]d\lambda\\
&=\mathbb{E}\!\left[X_n^+\int_0^{\overline X_n\wedge M}p\lambda^{p-2}\,d\lambda\right]\\
&=\frac{p}{p-1}\mathbb{E}\!\left[X_n^+(\overline X_n\wedge M)^{p-1}\right].
\end{aligned}
$$
再由 Hölder 不等式，
$$
\begin{aligned}
\mathbb{E}[(\overline X_n\wedge M)^p]
&\le\frac{p}{p-1}\left(\mathbb{E}(X_n^+)^p\right)^{1/p}
\left(\mathbb{E}[(\overline X_n\wedge M)^p]\right)^{(p-1)/p}.
\end{aligned}
$$
由于 $\overline X_n\wedge M\le M$，左边有限。若左边为 $0$ 则显然，否则两边同除以 $\left(\mathbb{E}[(\overline X_n\wedge M)^p]\right)^{(p-1)/p}$，得
$$
\left(\mathbb{E}[(\overline X_n\wedge M)^p]\right)^{1/p}
\le\frac{p}{p-1}\left(\mathbb{E}(X_n^+)^p\right)^{1/p}.
$$
两边取 $p$ 次方，令 $M\uparrow\infty$，由单调收敛定理即得结论。

**QED**

>[!thm] 鞅的 $L^p$ 极大不等式
>若 $\{Y_n\}_{n\ge1}$ 是鞅，$Y_n^*=\max_{1\le k\le n}|Y_k|$，则对 $1<p<\infty$，
>$$
>\mathbb{E}|Y_n^*|^p\le\left(\frac{p}{p-1}\right)^p\mathbb{E}|Y_n|^p.
>$$

^martingale-lp-maximal

**Proof**

由 Jensen 不等式，
$$
\mathbb{E}[|Y_{n+1}|\mid\mathscr{F}_n]\ge
\left|\mathbb{E}[Y_{n+1}\mid\mathscr{F}_n]\right|=|Y_n|.
$$
故 $\{|Y_n|\}$ 是非负下鞅，在上面的不等式中取 $X_n=|Y_n|$ 即可。若从 $0$ 开始编号，把最大值也从 $0$ 取起，结论同样成立。

**QED**

>[!example] 为什么 $p=1$ 时不成立
>取 $\xi_1,\xi_2,\ldots$ 独立同分布，$\mathbb{P}(\xi_i=1)=\mathbb{P}(\xi_i=-1)=1/2$。从 $1$ 出发，走到 $0$ 时停下，即
>$$
>\begin{gathered}
>S_0=1,\qquad S_n=1+\sum_{i=1}^n\xi_i,\\
>N=\inf\{n\ge0:S_n=0\},\qquad X_n=S_{n\wedge N}.
>\end{gathered}
>$$
>则 $\mathbb{E}|X_n|=1$，但 $\mathbb{E}\!\left[\max_{0\le m\le n}X_m\right]\uparrow+\infty$。

^doob-l1-counterexample

**Proof**

由[[离散鞅#^stopped-martingale|停止定理]]知 $\{X_n\}$ 是非负鞅，故 $\mathbb{E}|X_n|=\mathbb{E}X_n=\mathbb{E}S_0=1$。对整数 $k\ge2$，将起点 $1$ 平移到原点，两堵吸收壁就变为 $-1$ 和 $k-1$。在[[鞅的例子#^two-barriers|双吸收壁]]中取 $a=1,b=k-1$，得
$$
\mathbb{P}\!\left(\max_{0\le m\le n}X_m\ge k\right)
\uparrow\mathbb{P}\!\left(\sup_{m\ge0}X_m\ge k\right)=\frac1k.
$$
这里 $1/k$ 是在到达 $0$ 以前先到达 $k$ 的概率。$k=1$ 时由 $X_0=1$ 直接得到。于是
$$
\lim_{n\to\infty}\mathbb{E}\!\left[\max_{0\le m\le n}X_m\right]
=\mathbb{E}\!\left[\sup_{m\ge0}X_m\right]
=\sum_{k=1}^\infty\frac1k=+\infty.
$$
所以不存在与 $n$ 无关的常数 $C$，使 $\mathbb{E}[\max_{0\le m\le n}|X_m|]\le C\mathbb{E}|X_n|$ 对所有鞅都成立。这个例子也说明了[[一致可积鞅#^bounded-not-ui|一阶矩有界未必一致可积]]。

**QED**

>[!thm] 鞅的 $L^p$ 收敛定理
>设 $\{X_n\}_{n\ge0}$ 是鞅，$1<p<\infty$。若 $\sup_{n\ge0}\mathbb{E}|X_n|^p<\infty$，则存在 $X_\infty\in L^p$，使得
>$$
>X_n\xrightarrow{\mathrm{a.s.}}X_\infty,\qquad
>\mathbb{E}|X_n-X_\infty|^p\longrightarrow0.
>$$

^martingale-lp-convergence

**Proof**

由 $\mathbb{E}|X_n|\le(\mathbb{E}|X_n|^p)^{1/p}$，知 $\sup_n\mathbb{E}|X_n|<\infty$。由[[离散鞅#^martingale-convergence|鞅收敛定理]]，$X_n\xrightarrow{\mathrm{a.s.}}X_\infty$。

再由[[#^martingale-lp-maximal|鞅的 $L^p$ 极大不等式]]，
$$
\mathbb{E}\!\left[\max_{0\le m\le n}|X_m|^p\right]
\le\left(\frac p{p-1}\right)^p\sup_{n\ge0}\mathbb{E}|X_n|^p<\infty.
$$
令 $n\to\infty$，由单调收敛定理，$\mathbb{E}[\sup_{m\ge0}|X_m|^p]<\infty$。注意到 $|X_\infty|\le\sup_{m\ge0}|X_m|$，故 $X_\infty\in L^p$ 且
$$
|X_n-X_\infty|^p\le\left(2\sup_{m\ge0}|X_m|\right)^p.
$$
由[[积分与期望#^9122df|控制收敛定理]]，$\mathbb{E}|X_n-X_\infty|^p\to0$。

**QED**

>[!def] 有界变差函数（BV）与有限变差函数
>对 $[0,1]$ 的划分 $\nu:0=t_0<t_1<\cdots<t_n=1$，令
>$$
>\bigvee_0^1F=\sup_\nu\sum_{i=1}^n|F(t_i)-F(t_{i-1})|,
>$$
>其中上确界对所有划分取。若 $\bigvee_0^1F<\infty$，称 $F$ 在 $[0,1]$ 上有界变差。若对任意 $t<\infty$，$\bigvee_0^tF<\infty$，称 $F$ 在 $[0,\infty)$ 上为有限变差函数。

^finite-variation

有限变差函数可以写成两个增函数之差。事实上，令
$$
F_1(t)=\frac{\bigvee_0^tF-F(t)}{2},\qquad
F_2(t)=\frac{\bigvee_0^tF+F(t)}{2}.
$$
当 $s<t$ 时，$\bigvee_0^tF-\bigvee_0^sF\ge|F(t)-F(s)|$，故 $F_1,F_2$ 都单调不减，且
$$
\bigvee_0^tF=F_1(t)+F_2(t),\qquad F(t)=F_2(t)-F_1(t).
$$

>[!thm] 具有有限变差轨道的连续平方可积鞅
>设 $\{M_t\}_{t\ge0}$ 是连续平方可积鞅，即 $M_t$ 适应于 $\{\mathscr{F}_t\}_{t\ge0}$，轨道几乎处处连续，$\mathbb{E}M_t^2<\infty$，且 $s<t$ 时 $\mathbb{E}[M_t\mid\mathscr{F}_s]=M_s$。若其轨道几乎处处为有限变差函数，则
>$$
>\mathbb{P}(M_t=M_0,\ \forall t\ge0)=1.
>$$

^continuous-fv-martingale

**Proof**

对 $s<t$，由[[条件期望#^pull-out-known|提取可测随机变量]]，
$$
\mathbb{E}[M_sM_t]
=\mathbb{E}\!\left[M_s\mathbb{E}[M_t\mid\mathscr{F}_s]\right]
=\mathbb{E}M_s^2.
$$
展开平方，得 $\mathbb{E}(M_t-M_s)^2=\mathbb{E}M_t^2-\mathbb{E}M_s^2$。固定 $t$，取划分 $0=t_0<t_1<\cdots<t_n=t$，则
$$
\begin{aligned}
\mathbb{E}(M_t-M_0)^2
&=\sum_{i=1}^n\left(\mathbb{E}M_{t_i}^2-\mathbb{E}M_{t_{i-1}}^2\right)\\
&=\mathbb{E}\!\left[\sum_{i=1}^n(M_{t_i}-M_{t_{i-1}})^2\right].
\end{aligned}
$$
先看每一条连续的有限变差轨道，
$$
\sum_{i=1}^n(M_{t_i}-M_{t_{i-1}})^2
\le\max_{1\le i\le n}|M_{t_i}-M_{t_{i-1}}|\cdot\bigvee_0^t M.
$$
当 $\max_i(t_i-t_{i-1})\to0$ 时，由一致连续性，右边趋于 $0$。这里的平方和正是计算[[Continuous, Square-Integrable Martingales#^783219|二次变差]]时用到的和。

要对上式取期望，先设 $\bigvee_0^t M\le K$，其中 $K$ 是常数。此时右边不超过 $K^2$，由控制收敛定理得 $\mathbb{E}(M_t-M_0)^2=0$。

一般情形下，令
$$
\tau_K=\inf\left\{s\ge0:\bigvee_0^s M\ge K\right\}.
$$
连续有限变差轨道的总变差随时间连续，且由截至 $s$ 的轨道确定，故 $\tau_K$ 是停时。由[[Continuous-Time Martingales#^675f51|有界停时的抽样定理]]，$\{M_{s\wedge\tau_K}\}_{s\ge0}$ 仍为平方可积鞅，且总变差至多为 $K$。对它用刚才的结论，得 $M_{t\wedge\tau_K}=M_0$ a.s.

令 $K\uparrow\infty$，由于 $\bigvee_0^tM<\infty$ a.s.，故 $M_t=M_0$ a.s. 先对所有非负有理数 $t$ 取可数交，再由轨道连续性，对所有 $t\ge0$ 同时成立。

**QED**

>[!proposition] 离散平方可积鞅的 Doob 分解
>设 $\{X_n\}_{n\ge0}$ 是鞅，$X_0=0$，$\mathbb{E}X_n^2<\infty$。则 $\{X_n^2\}$ 是下鞅，且
>$$
>X_n^2=M_n+A_n,\qquad
>A_n=\sum_{k=1}^n\mathbb{E}[(X_k-X_{k-1})^2\mid\mathscr{F}_{k-1}],
>$$
>其中 $M_0=A_0=0$，$\{M_n\}$ 是鞅，$\{A_n\}$ 是可料增过程。

^square-martingale-decomposition

**Proof**

由于 $\mathbb{E}[X_k-X_{k-1}\mid\mathscr{F}_{k-1}]=0$，直接展开，
$$
\begin{aligned}
\mathbb{E}[X_k^2-X_{k-1}^2\mid\mathscr{F}_{k-1}]
&=\mathbb{E}[(X_k-X_{k-1})^2\mid\mathscr{F}_{k-1}]\\
&\quad+2X_{k-1}\mathbb{E}[X_k-X_{k-1}\mid\mathscr{F}_{k-1}]\\
&=A_k-A_{k-1}\ge0.
\end{aligned}
$$
故 $\{X_n^2\}$ 是下鞅。将 $A_k-A_{k-1}$ 移到左边，得 $M_k=X_k^2-A_k$ 满足 $\mathbb{E}[M_k\mid\mathscr{F}_{k-1}]=M_{k-1}$。又 $A_k$ 关于 $\mathscr{F}_{k-1}$ 可测，故 $\{A_k\}$ 可料。这就是[[The Doob-Meyer Decomposition|离散时间的 Doob 分解]]。

特别地，$\mathbb{E}X_n^2=\mathbb{E}A_n$。在[[离散鞅|简单对称随机游走]]中，$(S_k-S_{k-1})^2=1$，故 $A_n=n$，所得的鞅正是 $S_n^2-n$。

**QED**

>[!thm] 平方可积鞅的极大值估计
>仍设 $X_0=0$，$X_n^2=M_n+A_n$ 如上。令 $A_\infty=\lim_{n\to\infty}A_n$，则
>$$
>\mathbb{E}\!\left[\sup_{m\ge0}|X_m|^2\right]\le4\mathbb{E}A_\infty.
>$$

^square-maximal

**Proof**

在[[#^martingale-lp-maximal|Doob 不等式]]中取 $p=2$，
$$
\mathbb{E}\!\left[\max_{0\le m\le n}|X_m|^2\right]
\le4\mathbb{E}X_n^2=4\mathbb{E}(M_n+A_n)=4\mathbb{E}A_n.
$$
令 $n\to\infty$，两边用单调收敛定理即可。

**QED**

>[!thm] 用 $\mathbb{E}A_\infty^{1/2}$ 估计鞅的极大值
>在上面的条件下，
>$$
>\mathbb{E}\!\left[\sup_{m\ge0}|X_m|\right]\le3\mathbb{E}A_\infty^{1/2}.
>$$

^square-root-maximal

**Proof**

取 $a>0$，令
$$
N=\inf\{n\ge0:A_{n+1}>a^2\}.
$$
为什么看 $A_{n+1}$？因为 $A_{n+1}$ 关于 $\mathscr{F}_n$ 可测，且 $\{A_n\}$ 单调不减，所以
$$
\{N\le n\}=\{A_{n+1}>a^2\}\in\mathscr{F}_n.
$$
故 $N$ 是停时，且在 $A_{n+1}$ 超过 $a^2$ 的前一步就停下。这样对每个 $n$ 都有
$$
A_{N\wedge n}\le A_\infty\wedge a^2,\qquad
\{N<\infty\}=\{A_\infty>a^2\}.
$$
在 $\{N=\infty\}$ 上，对所有 $m$ 有 $X_{N\wedge m}=X_m$。于是
$$
\mathbb{P}\!\left(\sup_{m\ge0}|X_m|>a\right)
\le\mathbb{P}(N<\infty)
+\mathbb{P}\!\left(\sup_{m\ge0}|X_{N\wedge m}|>a\right).
$$
对下鞅 $\{X_{N\wedge m}^2\}$ 用[[#^doob-maximal|Doob 极大不等式]]，再对鞅 $M_n=X_n^2-A_n$ 用[[离散鞅#^stopped-martingale|停止定理]]，
$$
\begin{aligned}
\mathbb{P}\!\left(\max_{0\le m\le n}|X_{N\wedge m}|>a\right)
&\le\frac{\mathbb{E}X_{N\wedge n}^2}{a^2}\\
&=\frac{\mathbb{E}A_{N\wedge n}}{a^2}
\le\frac{\mathbb{E}[A_\infty\wedge a^2]}{a^2}.
\end{aligned}
$$
令 $n\to\infty$，代回上式，再对 $a$ 从 $0$ 到 $+\infty$ 积分，由[[Fubini定理及其应用#^f5a22d|尾积分公式]]，
$$
\begin{aligned}
\mathbb{E}\!\left[\sup_{m\ge0}|X_m|\right]
&\le\int_0^\infty\mathbb{P}(A_\infty>a^2)\,da
+\int_0^\infty\frac{\mathbb{E}[A_\infty\wedge a^2]}{a^2}\,da\\
&=\mathbb{E}A_\infty^{1/2}
+\int_0^\infty a^{-2}\int_0^{a^2}\mathbb{P}(A_\infty>b)\,db\,da.
\end{aligned}
$$
第二项交换积分次序，$0<b<a^2$ 即 $a>\sqrt b$，所以
$$
\begin{aligned}
\int_0^\infty a^{-2}\int_0^{a^2}\mathbb{P}(A_\infty>b)\,db\,da
&=\int_0^\infty\mathbb{P}(A_\infty>b)\int_{\sqrt b}^\infty a^{-2}\,da\,db\\
&=\int_0^\infty b^{-1/2}\mathbb{P}(A_\infty>b)\,db\\
&=2\mathbb{E}A_\infty^{1/2}.
\end{aligned}
$$
两项相加即得 $\mathbb{E}[\sup_{m\ge0}|X_m|]\le3\mathbb{E}A_\infty^{1/2}$。

**QED**

>[!note] 鞅的中心极限定理
>在[[中心极限定理的推广#^lindeberg-feller|Lindeberg–Feller 中心极限定理]]中，$\xi_1,\xi_2,\ldots$ 相互独立，$\mathbb{E}\xi_i=0$，$B_n=\sum_{i=1}^n\mathbb{E}\xi_i^2\to\infty$。Lindeberg 条件为对任意 $\varepsilon>0$，
>$$
>\frac1{B_n}\sum_{i=1}^n
>\mathbb{E}\!\left[\xi_i^2\mathbb{1}_{\{|\xi_i|>\varepsilon\sqrt{B_n}\}}\right]\longrightarrow0.
>$$
>现在把独立随机变量换成平方可积的**鞅差序列** $X_1,X_2,\ldots$，即 $X_i$ 关于 $\mathscr{F}_i$ 可测，$\mathbb{E}[X_i\mid\mathscr{F}_{i-1}]=0$。此时 $S_n=\sum_{i=1}^nX_i$ 是鞅，$S_0=0$。取 $B_n=\sum_{i=1}^n\mathbb{E}X_i^2\to\infty$，相应的条件为
>$$
>\frac1{B_n}\sum_{i=1}^n\mathbb{E}\!\left[
>X_i^2\mathbb{1}_{\{|X_i|>\varepsilon\sqrt{B_n}\}}
>\mid\mathscr{F}_{i-1}\right]\longrightarrow0\quad\text{a.s.}
>$$
>还要控制条件方差之和。对 $S_n^2$ 作[[#^square-martingale-decomposition|上面的分解]]，若
>$$
>\frac{A_n}{B_n}=\frac1{B_n}\sum_{i=1}^n
>\mathbb{E}[X_i^2\mid\mathscr{F}_{i-1}]
>\xrightarrow{\mathbb{P}}1,
>$$
>则 $S_n/\sqrt{B_n}\xrightarrow{d}N(0,1)$。独立情形下取自然流，有 $A_n=B_n$。
