设$X$为非零含幺$C^*$代数，$\varphi$为$X$上的[[C∗代数上的正泛函#^c122911|正泛函]]。

# 正泛函诱导的半内积

回顾[[Hilbert空间简介#^i112101|内积的定义]]，在$X$上令
$$
\langle x,y\rangle_\varphi=\varphi(y^*x)
$$
显然$\langle x,y\rangle_\varphi$对第一个变量线性。由[[C∗代数上的正泛函#^c122914|正泛函保持对合]]，
$$
\begin{aligned}
\langle y,x\rangle_\varphi
&=\varphi(x^*y)=\overline{\varphi(y^*x)}\\
&=\overline{\langle x,y\rangle_\varphi}
\end{aligned}
$$
又$\langle x,x\rangle_\varphi=\varphi(x^*x)\ge0$。所以这是一个半内积。要由此得到Hilbert空间，还有两个问题。

1. $\varphi(x^*x)=0$能否推出$x=0$？
2. 即使上式定义了内积，$X$关于这个内积诱导的范数是否完备？

对于第一个问题，考虑$\mathcal B(H)$上[[C∗代数上的正泛函#^c122912|由向量给出的正泛函]]$\varphi_h$。此时
$$
\varphi_h(T^*T)=\|Th\|^2
$$
只要$Th=0$，上式便为$0$，但$T$未必为零算子。例如当$\dim H\ge2$时，可取$T$为到$\{h\}^\perp$上的正交投影。

>[!example] $C[0,1]$的完备化
>取[[C∗代数上的正泛函#^c122913|积分给出的正泛函]]$\varphi$，则
>$$
>\langle f,g\rangle_\varphi
>=\varphi(g^*f)=\int_0^1f(t)\overline{g(t)}\,dt
>$$
>此时$\varphi(f^*f)=0$可推出$f=0$，故上式确为内积。相应的范数为
>$$
>\|f\|_\varphi^2=\varphi(f^*f)=\int_0^1|f(t)|^2\,dt
>$$
>虽然$C[0,1]$关于一致范数完备，但关于此范数并不完备。连续函数列在$L^2$范数下的极限未必有连续的代表元。$C[0,1]$关于此范数的完备化即为$L^2[0,1]$。

^c122921

以下先设$\varphi(x^*x)=0$能推出$x=0$。

>[!def] $H_\varphi$
>在$X$上定义内积$\langle a,b\rangle_\varphi=\varphi(b^*a)$，记
>$$
>\|a\|_\varphi=\varphi(a^*a)^{1/2}
>$$
>将$X$关于$\|\cdot\|_\varphi$完备化，所得的Hilbert空间记为$H_\varphi$。此时$X$在$H_\varphi$中稠密。

^c122922

# 左乘算子与GNS表示

固定$x\in X$，在$X$上定义线性算子
$$
\pi_x:a\mapsto xa
$$
要将$\pi_x$延拓到$H_\varphi$上，需证明它关于$\|\cdot\|_\varphi$有界。注意$X$原来的范数所满足的$\|xa\|\le\|x\|\|a\|$不能直接给出这个结论。

>[!lemma] 若$u\le v$，则$c^*uc\le c^*vc$
>设$u,v$为$X$中两个自伴元，$u\le v$，则对任意$c\in X$，
>$$
>c^*uc\le c^*vc
>$$

^c122923

**Proof**

因$v-u\ge0$，由[[C∗代数中的正元与正算子#^c122319|正元的等价刻画]]，可取$d\in X$使得$v-u=d^*d$。于是
$$
c^*vc-c^*uc=c^*d^*dc=(dc)^*(dc)\ge0
$$

**QED**

>[!proposition] 左乘算子的有界性
>对任意$x,a\in X$，有
>$$
>\|xa\|_\varphi\le\|x\|\|a\|_\varphi
>$$
>故$\pi_x$可唯一延拓为$H_\varphi$上的有界线性算子，仍记为$\pi_x$，且$\|\pi_x\|\le\|x\|$。

^c122924

**Proof**

因为$x^*x\ge0$，故
$$
\sigma(x^*x)\subseteq[0,\|x^*x\|]
$$
从而$\|x^*x\|\,1-x^*x\ge0$，即$x^*x\le\|x\|^2\,1$。由[[#^c122923|上面的引理]]，
$$
a^*x^*xa\le\|x\|^2a^*a
$$
由于$\varphi$将正元映为非负实数，故
$$
\begin{aligned}
\|\pi_xa\|_\varphi^2
&=\varphi\big((xa)^*(xa)\big)\\
&=\varphi(a^*x^*xa)\\
&\le\|x\|^2\varphi(a^*a)=\|x\|^2\|a\|_\varphi^2
\end{aligned}
$$
因此$\pi_x$有界。对任意$h\in H_\varphi$，取$a_n\in X$使得$\|a_n-h\|_\varphi\to0$。由上式，$\{xa_n\}$为Cauchy列，令
$$
\pi_xh=\lim_{n\to\infty}xa_n
$$
极限与$a_n$的选取无关，且$\|\pi_xh\|_\varphi\le\|x\|\|h\|_\varphi$。由$X$在$H_\varphi$中稠密知延拓唯一。

**QED**

![[左乘算子在完备化上的延拓.svg|650]]

>[!thm] GNS表示
>映射
>$$
>\pi:X\to\mathcal B(H_\varphi),\quad x\mapsto\pi_x
>$$
>为保单位元的$*$同态，称为由$\varphi$诱导的GNS表示。

^c122925

**Proof**

任取$x,y,a\in X$，$\lambda\in\mathbb C$，则
$$
\begin{aligned}
\pi_{x+\lambda y}a&=xa+\lambda ya=(\pi_x+\lambda\pi_y)a\\
\pi_{xy}a&=(xy)a=x(ya)=\pi_x\pi_ya\\
\pi_1a&=a
\end{aligned}
$$
由稠密性，上述等式在$H_\varphi$上仍成立。

再证$(\pi_x)^*=\pi_{x^*}$。对任意$a,b\in X$，
$$
\begin{aligned}
\langle\pi_xa,b\rangle_\varphi
&=\langle xa,b\rangle_\varphi=\varphi(b^*xa)\\
&=\varphi\big((x^*b)^*a\big)\\
&=\langle a,x^*b\rangle_\varphi
=\langle a,\pi_{x^*}b\rangle_\varphi
\end{aligned}
$$
由连续性，上式对任意$a,b\in H_\varphi$也成立，故$(\pi_x)^*=\pi_{x^*}$。

**QED**

若$\varphi(a^*a)=0$不能推出$a=0$，则令$N_\varphi=\{a\in X:\varphi(a^*a)=0\}$。由[[C∗代数上的正泛函#^c122915|Cauchy-Schwarz不等式]]，$a\in N_\varphi$当且仅当对任意$b\in X$都有$\varphi(b^*a)=0$。故$N_\varphi$为线性子空间，在[[商空间#^q62705|商空间]]$X/N_\varphi$上令
$$
\langle[a],[b]\rangle_\varphi=\varphi(b^*a)
$$
便得到内积。由[[#^c122924|左乘算子的估计]]，$a\in N_\varphi$时$xa\in N_\varphi$，故$[a]\mapsto[xa]$良定义。此时将$X/N_\varphi$关于上述内积完备化即可。
