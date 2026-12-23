以下$X$为非零含幺$C^*$代数，不要求$X$交换。

# 正元

若$x=x^*$，则$C^*(1,x)$为交换$C^*$代数。由[[C∗代数的基本性质与谱不变性#^c121609|交换情形下自伴元的谱]]及[[C∗代数的基本性质与谱不变性#^c121610|谱的不变性]]，
$$
\sigma_X(x)=\sigma_{C^*(1,x)}(x)\subseteq\mathbb R
$$

>[!def] 正元
>设$x\in X$，若$x=x^*$且$\sigma(x)\subseteq[0,+\infty)$，则称$x$为正元，记为$x\ge0$。记$X$中全体正元组成的集合为$X_+$。

^c122311

例如在$C(K)$中，$f^*=\overline f$，$\sigma(f)=f(K)$，故$f$自伴当且仅当$f$为实值函数，$f\ge0$当且仅当对每个$t\in K$都有$f(t)\ge0$。这里$K$为紧Hausdorff空间。

## 自伴元的正部与负部

>[!thm] 自伴元的分解
>设$x=x^*$，则存在唯一的一对正元$a,b$使得
>$$
>x=a-b,\quad ab=0
>$$
>称$a,b$分别为$x$的正部与负部，记为$x_+,x_-$。

^c122312

**Proof**

先考虑$X=C(K)$的情形。若$f$为实值连续函数，令
$$
f_+=\frac{|f|+f}{2},\quad f_-=\frac{|f|-f}{2}
$$
则$f_+,f_-$仍连续，且$f_+,f_-\ge0$，$f=f_+-f_-$，$f_+f_-=0$。注意负部$f_-$也是非负的。

另设$f=g_1-g_2$，其中$g_1,g_2\ge0$，$g_1g_2=0$。任取$t\in K$，当$f(t)>0$时，$g_1(t)>g_2(t)\ge0$，只能有$g_2(t)=0$，故$g_1(t)=f(t)$。当$f(t)<0$时，同理有$g_1(t)=0$，$g_2(t)=-f(t)$。若$f(t)=0$，由$g_1(t)=g_2(t)$且乘积为零知两者均为零。故$g_1=f_+$，$g_2=f_-$。

对一般的$X$，由于$\sigma(x)\subseteq\mathbb R$，将下列两个实函数限制在$\sigma(x)$上
$$
F_+(t)=\frac{|t|+t}{2},\quad F_-(t)=\frac{|t|-t}{2}
$$

![[实函数的正部与负部.svg|650]]

由[[Gelfand表示定理与连续函数演算#^c122304|连续函数演算]]，令$a=F_+(x)$，$b=F_-(x)$。因$F_+,F_-$为实值函数，故$a,b$自伴。由[[Gelfand表示定理与连续函数演算#^c122305|谱映射定理]]，
$$
\sigma(a)=F_+(\sigma(x))\subseteq[0,+\infty),\quad
\sigma(b)=F_-(\sigma(x))\subseteq[0,+\infty)
$$
所以$a,b\ge0$。又$F_+(t)-F_-(t)=t$，$F_+F_-=0$，故$a-b=x$，$ab=0$。

下面证明唯一性。若还有$x=c-d$，其中$c,d\ge0$，$cd=0$，则$dc=(cd)^*=0$。因此由$1,c,d$生成的$C^*$代数$A=C^*(1,c,d)$为交换代数。因$x=c-d\in A$，故
$$
a,b\in C^*(1,x)\subseteq A
$$
记$\Delta=\Delta(A)$。由[[Gelfand表示定理与连续函数演算#^c122302|Gelfand表示定理]]，在$C(\Delta)$中有
$$
\widehat x=\widehat a-\widehat b=\widehat c-\widehat d,\quad
\widehat a\widehat b=\widehat c\widehat d=0
$$
由谱的不变性，$\widehat a(\Delta)=\sigma_A(a)=\sigma_X(a)\subseteq[0,+\infty)$，其余三个函数同理也非负。由连续函数情形的唯一性，$\widehat a=\widehat c$，$\widehat b=\widehat d$。故$a=c$，$b=d$。

**QED**

# 正元的范数刻画与偏序

>[!proposition] 正元的范数刻画
>设$x=x^*$，则下列命题等价
>1. $x\ge0$。
>2. 对任意$t\ge\|x\|$，都有$\|t1-x\|\le t$。
>3. 存在$t\ge\|x\|$，使得$\|t1-x\|\le t$。

^c122313

**Proof**

先证$1\Longrightarrow2$。若$x\ge0$，则$\sigma(x)\subseteq[0,\|x\|]$。对任意$t\ge\|x\|$，由谱映射定理，
$$
\sigma(t1-x)=t-\sigma(x)\subseteq[t-\|x\|,t]\subseteq[0,t]
$$
因$t1-x$自伴，由[[C∗代数的基本性质与谱不变性#^c121605|正规元的谱半径]]得$\|t1-x\|=r(t1-x)\le t$。

$2\Longrightarrow3$显然，取$t=\|x\|$即可。

再证$3\Longrightarrow1$。任取$\lambda\in\sigma(x)$，则$\lambda\in\mathbb R$且$t-\lambda\in\sigma(t1-x)$。故
$$
|t-\lambda|\le r(t1-x)=\|t1-x\|\le t
$$
从而$\lambda\ge0$，即$x\ge0$。

**QED**

>[!thm] 正元构成闭锥
>1. 若$a_n\ge0$且$a_n\to a$，则$a\ge0$。
>2. 若$a,b\ge0$，则$a+b\ge0$。若$\alpha\ge0$，则$\alpha a\ge0$。

^c122314

**Proof**

由[[C∗代数的基本性质与谱不变性#^c121602|对合的等距性]]，$a_n^*=a_n$两边取极限得$a^*=a$。由[[#^c122313|正元的范数刻画]]，取$t=\|a_n\|$，则
$$
\big\|\,\|a_n\|1-a_n\big\|\le\|a_n\|
$$
令$n\to\infty$，得$\big\|\,\|a\|1-a\big\|\le\|a\|$，故$a\ge0$。

若$a,b\ge0$，则$a+b$自伴。取$t=\|a\|+\|b\|$，则$t\ge\|a+b\|$，且
$$
\begin{aligned}
\|t1-(a+b)\|
&\le\big\|\,\|a\|1-a\big\|+\big\|\,\|b\|1-b\big\|\\
&\le\|a\|+\|b\|=t
\end{aligned}
$$
故$a+b\ge0$。又对任意$\alpha\ge0$，$\sigma(\alpha a)=\alpha\sigma(a)\subseteq[0,+\infty)$，故$\alpha a\ge0$。

**QED**

>[!cor] 自伴元上的偏序
>对自伴元$a,b$，规定$a\ge b$当且仅当$a-b\ge0$，则$\ge$为全体自伴元上的一个偏序。

**Proof**

由$0\ge0$知$a\ge a$。若$a\ge b$，$b\ge c$，则$a-c=(a-b)+(b-c)\ge0$，故$a\ge c$。若$a\ge b$且$b\ge a$，则$\sigma(a-b)\subseteq[0,+\infty)$且$\sigma(a-b)\subseteq(-\infty,0]$。故$\|a-b\|=r(a-b)=0$，即$a=b$。

**QED**

# 正元的方根

>[!proposition] 正元的$n$次方根
>若$x\ge0$，$n\in\mathbb N$，$n\ge1$，则存在唯一的$y\ge0$使得$y^n=x$。称$y$为$x$的正$n$次方根，记为$x^{1/n}$。

^c122315

**Proof**

因$\sigma(x)\subseteq[0,+\infty)$，在$\sigma(x)$上取$F(t)=t^{1/n}$，令$y=F(x)$。由连续函数演算及谱映射定理，$y$自伴，$\sigma(y)=F(\sigma(x))\subseteq[0,+\infty)$，故$y\ge0$。又$F(t)^n=t$，所以$y^n=x$。

若另有$z\ge0$且$z^n=x$，则$zx=z^{n+1}=xz$，故$z$与$x$的任意多项式可交换。由于$x$自伴，
$$
y\in C^*(1,x)=\overline{\{p(x):p\text{为多项式}\}}
$$
取极限得$zy=yz$。于是$A=C^*(1,y,z)$为交换$C^*$代数。对任意$\varphi\in\Delta(A)$，有
$$
\widehat y(\varphi)^n=\widehat x(\varphi)=\widehat z(\varphi)^n
$$
由于$\widehat y(\varphi),\widehat z(\varphi)$均为非负实数，故$\widehat y(\varphi)=\widehat z(\varphi)$，从而$y=z$。

**QED**

# 正元与$y^*y$

若$x\ge0$，取$y=x^{1/2}$，则$y=y^*$，$x=y^2=y^*y$。反过来，给定任意$y\in X$，显然$y^*y$自伴，下面证明它的谱包含于$[0,+\infty)$。

>[!lemma] 引理1　$xy$与$yx$的非零谱相同
>设$x,y$为含幺Banach代数中的元素，$\lambda\ne0$，则$xy-\lambda1$可逆当且仅当$yx-\lambda1$可逆。

^c122316

**Proof**

设$z=(xy-\lambda1)^{-1}$。直接计算
$$
\begin{aligned}
(yx-\lambda1)(yzx-1)
&=y(xy-\lambda1)zx-yx+\lambda1=\lambda1\\
(yzx-1)(yx-\lambda1)
&=yz(xy-\lambda1)x-yx+\lambda1=\lambda1
\end{aligned}
$$
故$(yx-\lambda1)^{-1}=\dfrac{1}{\lambda}(yzx-1)$。交换$x,y$的位置即得反向结论。

**QED**

>[!lemma] 引理2
>若$x^*x\le0$且$xx^*\ge0$，则$x=0$。

^c122317

**Proof**

由条件，
$$
\sigma(x^*x)\subseteq(-\infty,0],\quad \sigma(xx^*)\subseteq[0,+\infty)
$$
由[[#^c122316|引理1]]，$x^*x$与$xx^*$的非零谱相同，故$\sigma(x^*x)=\{0\}$。因$x^*x$自伴，
$$
\|x\|^2=\|x^*x\|=r(x^*x)=0
$$
所以$x=0$。

**QED**

>[!lemma] 引理3
>对任意$x\in X$，有$xx^*+x^*x\ge0$。

^c122318

**Proof**

将$x$写成[[C∗代数的基本性质与谱不变性#^c121604|两个自伴元的线性组合]]$x=a+ib$，则$x^*=a-ib$。于是
$$
\begin{aligned}
xx^*+x^*x
&=(a+ib)(a-ib)+(a-ib)(a+ib)\\
&=2(a^2+b^2)
\end{aligned}
$$
因$a$自伴，故$\sigma(a)\subseteq\mathbb R$，由谱映射定理知$\sigma(a^2)=\{\lambda^2:\lambda\in\sigma(a)\}\subseteq[0,+\infty)$，即$a^2\ge0$。同理$b^2\ge0$。由[[#^c122314|正元对加法封闭]]即得结论。

**QED**

>[!thm] 正元的等价刻画
>设$x\in X$，则
>$$
>x\ge0\Longleftrightarrow\exists y\in X,\quad x=y^*y
>$$
>这里不要求$y$自伴。

^c122319

**Proof**

必要性由[[#^c122315|正平方根的存在性]]即得。

反过来，设$x=y^*y$。因$x$自伴，将它写成[[#^c122312|正部与负部的差]]
$$
y^*y=a-b,\quad a,b\ge0,\quad ab=0
$$
只需证明$b=0$。令$w=yb$，则
$$
w^*w=b^*y^*yb=b(a-b)b=-b^3\le0
$$
这里$b^3\ge0$由谱映射定理得到。又由[[#^c122318|引理3]]，$ww^*+w^*w\ge0$，故
$$
ww^*=(ww^*+w^*w)+b^3\ge0
$$
由[[#^c122317|引理2]]知$w=0$，从而$b^3=0$。由于$b\ge0$，由正立方根的唯一性得$b=0$。故$x=a\ge0$。

**QED**

# Hilbert空间上的正算子

>[!thm] 正算子的刻画
>设$H$为复Hilbert空间，$T\in\mathcal B(H)$，则
>$$
>T\ge0\Longleftrightarrow\langle Th,h\rangle\ge0,\quad\forall h\in H
>$$

^c122320

**Proof**

若$T\ge0$，由[[#^c122319|正元的等价刻画]]，可取$S\in\mathcal B(H)$使得$T=S^*S$。于是
$$
\langle Th,h\rangle=\langle S^*Sh,h\rangle=\langle Sh,Sh\rangle=\|Sh\|^2\ge0
$$

反过来，若对任意$h\in H$都有$\langle Th,h\rangle\ge0$，则$\langle Th,h\rangle\in\mathbb R$，由[[Hilbert空间上的伴随算子|自伴算子的刻画]]知$T=T^*$。于是$\sigma(T)\subseteq\mathbb R$，只需证明任意负实数都不属于$\sigma(T)$。

任取$\lambda>0$，考虑$A=T+\lambda I$。对任意$h\in H$，
$$
\begin{aligned}
\|(T+\lambda I)h\|^2
&=\|Th\|^2+\lambda\langle Th,h\rangle
+\lambda\langle h,Th\rangle+\lambda^2\|h\|^2\\
&=\|Th\|^2+2\lambda\langle Th,h\rangle+\lambda^2\|h\|^2\\
&\ge\lambda^2\|h\|^2
\end{aligned}
$$
故$\|Ah\|\ge\lambda\|h\|$。由[[紧算子#^b42014|下有界算子的性质]]，$A$单射且$\text{range}(A)$闭。又$A=A^*$，由[[Hilbert空间上的伴随算子|核与值域的关系]]，
$$
\text{range}(A)=\overline{\text{range}(A)}
=(\ker A^*)^\perp=(\ker A)^\perp=H
$$
所以$A$满射，且$A^{-1}$有界，即$-\lambda\notin\sigma(T)$。故$\sigma(T)\subseteq[0,+\infty)$，从而$T\ge0$。

**QED**

